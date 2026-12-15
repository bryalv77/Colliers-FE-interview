Create a user list view with search

Description

As a user of the application, I want to see a full list of all the users in the platform.
Above that list, or table, I should be able to search and filter based on the name of the user

Design
![image-6.png](./image-6.png)
Acceptance criteria
[ ] When navigating to the home app, As a user, I see a table with all the users rendered
[ ] The rendered table should have 4 columns, ID, name, surname and role
[ ] Above the table there should be an input. As a user I should be able to search for a name in the table

Create a user detail view

Description
In the homepage we have a table with all available users in the platform.
As a user, when I click on a row, I should get the detailed information of the user in a nice way.
The detailed view contains the avatar for the user, and all the text info available there.
It should have action buttons for the edition, removal and email.
Since the platform is not ready yet for removal, this action can be mocked.
Design

![image-7.png](./image-7.png)
Acceptance criteria

[ ] When in the home of the app, As a user, IF I click on a row of the table, I see the detailed view of the user clicked
[ ] As a user I should be able to see all the information of the user coming from the backend
[ ] As a user I should be able to see three "actions" for the user: Mail, edit and remove
[ ] As a user, when i click on the "email" button I should be able to send that user an email using my default mail software
[ ] As a user, when I click on "edit", some feedback from the app should say that the function is not ready yet
[ ] As a user, when I click on "delete", it should delete the user from the list.
