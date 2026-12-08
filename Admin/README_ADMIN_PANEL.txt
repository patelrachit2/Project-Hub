PROJECTHUB COLLEGE ADMIN PANEL
==============================

Theme
-----
The Admin panel uses the same dark glassmorphism / cyan-purple neon visual language as the Student panel.

Pages
-----
login.html              College Admin login; no Admin signup.
dashboard.html          Admin dashboard and KPIs.
people.html             Student + Faculty CRUD.
import.html             Multiple CSV import + import history + cascade deletion.
academic.html           Department/Course/Semester/Division/Subject CRUD.
projects.html           Project CRUD and status management. Admin does NOT set deadlines.
evaluations.html        Evaluation overview, rubric CRUD, evaluation settings and reports.
chatbot.html            AI chatbot configuration.
announcements.html      Announcement CRUD.
reports.html            College administrative reports.
github.html             Repository metadata CRUD.
notifications.html      Notification management.
settings.html           College settings.
profile.html            Admin profile.
logout.html             Logout redirect.

People import behavior
----------------------
Multiple CSV files can be selected together. Files are classified as Student or Faculty from filename/columns.
Every imported record stores its importId. Deleting an import file asks for confirmation and deletes all records
created from that import. This is a front-end/localStorage implementation for the academic demo.

Authentication
--------------
College Admin accounts are created only by the Join ProjectHub -> Admin Information flow.
The Admin login uses the password entered during registration.
There is no College Admin signup inside the Admin panel.

Data storage
------------
This demo uses browser localStorage. A production deployment should replace it with a PHP/MySQL backend,
server-side authentication, password hashing, authorization, and transactional database deletion.
