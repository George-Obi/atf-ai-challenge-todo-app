Tickd — To-Do List Web App
Tickd is a full-stack to-do list application built by The Visionaries for the ATF Warm Up Exercise. It allows users to create accounts, organise tasks into separate lists, and manage their tasks from a responsive web interface.
Live Application
Frontend: https://atf-todo.vercel.app
Backend API: https://atf-to-do.app.onrender.com
Interactive API documentation: https://atf-to-do.app.onrender.com/docs
Source code: https://github.com/George-Obi/atf-ai-challenge-todo-app
Features
Authentication
User registration and login with email and password.
Passwords are hashed before being stored.
Authenticated API requests use JWT bearer tokens.
The frontend restores an existing session when the page is refreshed.
Users can log out.
Protected pages and API routes require authentication.

Lists
Create a to-do list.
View the lists belonging to the signed-in user.
Rename a list.
Delete a list.

Tasks
Add tasks to a list.
Edit task text.
Mark tasks as complete or reopen them.
Delete tasks.
Distinguish completed tasks from open tasks.
View the number of open tasks in a list.

Data and access control
Lists and tasks are stored in a PostgreSQL database.
Users can access only their own lists and tasks.
Task and list data are retrieved from the server, so they are available when the user signs in from another browser or device.

Technology Stack
Area
Technologies
Frontend
React, TypeScript, Vite, React Router
Styling
Tailwind CSS
Backend
Python, FastAPI
Database
PostgreSQL, SQLAlchemy
Authentication
JWT bearer tokens
Password security
pwdlib password hashing
Frontend hosting
Vercel
Backend hosting
Render
Database hosting
Supabase



API Overview
The backend exposes endpoints for:
Authentication: registration, login, and retrieving the current user.
Lists: creating, retrieving, updating, and deleting a user's lists.
Items: creating, retrieving, updating, completing/reopening, and deleting list items.
For the exact routes, request formats, and response schemas, open the interactive API documentation:
https://atf-to-do.app.onrender.com/docs

Test Account

Email: ramzy@gmail.com
Password: ramzy2050


Known Limitations
Email ownership verification is not currently implemented. Account registration does not send a verification code or confirmation email.
A password-reset-by-email flow is not currently implemented.
These are not core requirements in the supplied Warm Up Exercise brief, but they are improvements that will be made to the app.
README will be updated as soon as extra features are implemented.

Team
The Visionaries
Built for the ATF Warm Up Exercise.