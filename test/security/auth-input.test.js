const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const root = path.join(__dirname, "../..");
function load(file, mocks) {
  const module = { exports: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"), {
    module, exports: module.exports, Buffer, console: {error(){},log(){}},
    require(name) { if (!(name in mocks)) throw Error("Unexpected module: "+name); return mocks[name]; }
  });
  return module.exports;
}
function response() {
  return { code: 200, status(n) { this.code=n; return this; }, json(v) { this.body=v; return this; }, send(v) { this.body=v; return this; } };
}
test("JWT only accepts signed user identities with the expected shape", () => {
  let payload, options, called=0;
  const auth = load("middleware/auth.js", {
    jsonwebtoken: {verify(token,key,opts){options=opts;return payload;}},
    "../config/keys": {secretOrKey:"dummy"}
  });
  for (const bad of [null, {}, {user:{id:{}}}, {user:{id:"not-an-id"}}]) {
    payload=bad; const res=response(); auth({header:()=>"test"},res,()=>called++);
    assert.equal(res.code,401);
  }
  payload={user:{id:"0123456789abcdef01234567"}};
  const req={header:()=>"test"}; auth(req,response(),()=>called++);
  assert.equal(called,1); assert.equal(options.algorithms.join(","),"HS256");
});
test("login rejects structured input before database lookup", async () => {
  let queries=0;
  const auth=load("controllers/auth.js", {
    "express-validator/check": {validationResult:()=>({isEmpty:()=>true})},
    bcryptjs:{},jsonwebtoken:{}, "../config/keys":{},
    "../models/User":{findOne(){queries++;}}
  });
  for (const body of [{email:{},password:"test"},{email:"a@example.com",password:{}},null]) {
    const res=response();await auth.postAuth({body},res);assert.equal(res.code,400);
  }
  assert.equal(queries,0);
});
test("registration rejects structured input and oversized bcrypt passwords",async()=>{
  let queries=0;
  const users=load("controllers/users.js",{
    "express-validator/check":{validationResult:()=>({isEmpty:()=>true})},
    bcryptjs:{},gravatar:{},jsonwebtoken:{}, "../config/keys":{},
    "../models/User":{findOne(){queries++;}}
  });
  for(const body of [{name:"A",email:{},password:"test"},{name:"A",email:"a@example.com",password:"a".repeat(73)}]){
    const res=response(); await users.user({body},res);assert.equal(res.code,400);
  }
  assert.equal(queries,0);
});
test("comment deletion targets requested comment and enforces ownership",async()=>{
  let handler, post;
  const router={post(){},get(){},delete(route,...handlers){if(route==="/comment/:id/:comment_id")handler=handlers[handlers.length-1];}};
  load("routes/posts.js",{
    express:{Router:()=>router},"express-validator/check":{check:()=>({not(){return this;},isEmpty(){return this;}})},
    "../middleware/auth":()=>{},"../models/Post":{findById:async()=>post},"../models/Profile":{},"../models/User":{}
  });
  post={comments:[{id:"first",user:"owner"},{id:"second",user:"owner"},{id:"third",user:"other"}],save:async()=>{}};
  let res=response();await handler({params:{id:"p",comment_id:"third"},user:{id:"owner"}},res);assert.equal(res.code,401);
  res=response();await handler({params:{id:"p",comment_id:"second"},user:{id:"owner"}},res);
  assert.equal(post.comments.map(c=>c.id).join(","),"first,third");
  post=null;res=response();await handler({params:{id:"p",comment_id:"first"},user:{id:"owner"}},res);assert.equal(res.code,404);
});
