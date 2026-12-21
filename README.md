# Single Page Web Application - ReactJS App & API.


App link: https://assignment2ewd.herokuapp.com/

## Overview.
It is a portfolio app wherein the user can login, add their details such as Education, experiences and can view other users too.

 . . . . . List of user features . . . . 
 
 + Used redux for state management
 + Testing with the Redux Chrome extension
 + Prop-Type validation used.
 + Authenticated and signed up users email and password and other data stored in MongoDB Atlas
 + Protected routes against unauthenticated users
 + Front end and backend form validation
 + Used concurrently to run both front end and backend in parallel.
 + All routes tested in Postman
 + Unit testing for the models
 + Deployed to Heroku with a postbuild script
 + Used font awesome for styling
 + React Hooks, Async/Await & modern practices
 + Created extensive API but could not complete it in the front end
 + Custom backend middleware (auth) to check for token
 + nodemon used during app development
 + Leveraged WebStorm IntelliSense and prettier File Watcher for auto imports and formatting code automatically.

## Installation requirements.

Run `npm install` and then `npm run dev` to run both frontend and backend concurrently

## Test Suites in Postman.

Diagram of sample of the test data used in Postman.

![][postman]

Diagram of the redux dev tools extension highlighting some of the action types used.

![][reduxActionTypes]

## App Component Design (Backend).

![][folderStructure]

This displays the organization of files for the Backend API with the placement of business logic in controllers, routes, models having the schema and middleware which checks if a user possesses a valid token or not.

## UI Design.

Add education route

![][addEducation]

Add experience route

![][addExperience]

Create profile route

![][createProfile]

Dashboard route

![][dashboard]

## Routing and API Design.
Users and Auth:
+ /auth - **POST** - login user
+ /auth - **GET** -  get authenticated user
+ /users - **POST** - register user

Profiles:
+ /profile - **POST** - Create and update profile
+ /profile/me - **GET** - get logged in profile
+ /profile - **GET** - get all profiles
+ /profile/user/:user_id - **GET** - get profile by user id
+ /profile - **DELETE** - delete a profile
+ /profile/experience - **PUT** - add a experience(which is a part of profile- hence PUT is used)
+ /profile/education - **PUT** - add education
+ /profile/experience/:exp_id - **DELETE** - delete a experience by its id
+ /profile/education/:edu_id - **DELETE** - delete education by its id
+ profile/github/:github_username - **GET** - get 5 github repositories.

Posts:
+ /posts - **POST** - add a post
+ /posts - **GET** - get all posts
+ /posts/:user_id - **GET** - get post by user id
+ /posts/:user_id - **DELETE** - delete post by user id
+ /posts/comment/:id - **POST** - add a comment by user id
+ /posts/comment/:id - **DELETE** - delete a comment by user id

All routes except get all users and login and register are protected.

# Web API Deployment and CI
The app is deployed on Heroku.

Travis CI
![][ci]
## Web API Install and Operation
![][test]
+ `npm run test` runs the test cases specified and also produces coverage report for which nyc test coverage tool is used

+ `npm run dev` runs server and client using concurrently package

+ `heroku-postbuild` is a post build script so that client and server run in heroku without any issues.

## API Configuration
The configuration approach for the API:
~~~bash
NODE_ENV=development
PORT=5000 in server.js in root folder for running server side.
PORT=3000 for running client side.
HOST=localhost
mongoDB=https://cloud.mongodb.com/v2/5bdb868fc56c9822a3a1837b#clusters/detail/AssignmentCluster
~~~

## Extra features

 + Used bcryptjs for hashing the passwords 
 + Used Gravatar for getting every user profile picture if uploaded to Gravatar email.
+ Used Morgan for logging in development
+ Used express-validator
+ Used New Relic for analytics
![][analytics]
+ Used prettier as a File Watcher on WebStorm to prettify code on save.
+ Protection from CORS errors in app.js (server side) 

## Independent learning.

+ React Redux for efficient state management.
+ Redux middleware (Thunk) for asynchronous tasks
+ Used react hooks
+ Prop type validation


[postman]: ./postman.png
[reduxActionTypes]: ./reduxActionTypes.png
[folderStructure]: ./folderStructure.png
[addEducation]: ./addEducation.png
[addExperience]: ./addExperience.png
[createProfile]: ./createProfile.png
[dashboard]: ./dashboard.png
[ci]: ./ci.png
[test]: ./testing.png
[analytics]: ./analytics.png

## Security configuration

Before running or deploying, configure a newly generated `JWT_SECRET` (at least 32 random bytes) and `MONGODB_URI` in the deployment secret store or process environment. The GitHub public repository lookup works without credentials; optionally set `GITHUB_API_TOKEN` for authenticated API requests. Set `NEW_RELIC_LICENSE_KEY` only if monitoring is needed. Tests can use `MONGODB_TEST_URI` or the existing local test database.

Previously committed credentials must be revoked or rotated at the issuing services. Never reuse old values, commit environment files, or place credentials in URLs. Changing the JWT signing secret invalidates old sessions. Removing current source values does not remove them from Git history.

## Dependency verification

Use Node.js 24. Install and test the server with `npm ci && npm test`; install and test the client with `npm ci --prefix client && npm test --prefix client`. Start the server with `npm start` and the Vite development server with `npm run client`. Build the production client via `npm run build --prefix client`; Express serves the resulting `client/build` directory. Run `npm audit --audit-level=low` in both directories.

The environment variables documented above must be configured in deployment before switching to this release. Previously committed credentials must be revoked or rotated separately; deleting them from the current source does not invalidate historical copies.
