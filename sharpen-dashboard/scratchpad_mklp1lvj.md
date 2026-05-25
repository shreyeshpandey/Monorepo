# Task: Extract 10 Instructor Solution Test Cases
Goal: Extract Title, ID, Description, and Test Steps for SHARPEN-7538 down to SHARPEN-7524.

## Test Cases to Extract:
1. SHARPEN-7538 - Solution_Verify the functionality of create button on Guided Solutions page (Instructor)
2. SHARPEN-7537
3. SHARPEN-7536
4. SHARPEN-7535
5. SHARPEN-7534 - Solution_Verify the functionality of unpublishing a Guided Solutions set (Instructor)
6. SHARPEN-7533
7. SHARPEN-7532
8. SHARPEN-7531
9. SHARPEN-7525
10. SHARPEN-7524

## Progress:
- [x] SHARPEN-7538
    - Title: Solution_Verify the functionality of create button on Guided Solutions page (Instructor)
    - Description: (None/Redundant with title)
    - Test Steps:
        1. Navigate to Advantage sharpen Website | Expected: The Advantage Sharpen landing page loads successfully.
        2. Enter valid registered email address | Expected: The email input field labeled "Your Email" contains a valid email address associated with a Sharpen Instructor account.
        3. Click Continue or press Enter | Expected: A 6-digit verification code is sent to the registered email address.
        4. Open the email account and find the verification email | Expected: The verification email is received and contains a 6-digit code.
        5. Enter valid 6-digit verification code received via email | Expected: The correct 6-digit code from the verification email is typed into the code input field.
        6. Click Continue or press Enter | Expected: The sign-in process is completed, and the user is redirected to the main dashboard or landing page of Advantage Sharpen.
        7. Click on the 'Library' tab in the navigation menu. | Expected: User is navigated to the 'Library' page.
        8. Search for any specific title (e.g. Sharp) | Expected: The search results are displayed with the titles matching the search term.
        9. Click on any title (e.g. Sharp) | Expected: User is navigated to the title details page.
        10. Click on View title button | Expected: User should be navigated to chapters page
        11. Click on any chapter tile | Expected: Chapter tile should expand and show all the activities inside it.
        12. Click on Guided Solutions | Expected: User should be navigated to a page where all the Guided Solutions are displayed.
        13. Click on create button on the top right of the page | Expected: User should be navigated to a page where user can create a new Guided Solution set.
- [ ] SHARPEN-7537 (Not in filter/To be Automated)
- [ ] SHARPEN-7536 (Not in filter/To be Automated)
- [ ] SHARPEN-7535 (Not in filter/To be Automated)
- [x] SHARPEN-7534
    - Title: Solution_Verify the functionality of unpublishing a Guided Solutions set (Instructor)
    - Description: (None/Redundant with title)
    - Test Steps:
        1. Navigate to Advantage sharpen Website | Expected: The Advantage Sharpen landing page loads successfully.
        2. Enter valid registered email address | Expected: The email input field labeled "Your Email" contains a valid email address associated with a Sharpen account.
        3. Check agreement checkbox | Expected: The agreement checkbox is selected.
        4. Click "Agree & Continue" button | Expected: The button is clicked. The user is successfully navigated to the People page.
        5. (Missing from view/Assume standard login)
        6. (Missing from view/Assume standard login)
        7. verify global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and clickable
        8. Click global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and all the items inside should be displayed
        9. Click on Library option | Expected: User should be navigated to Library page
        10. Click on a published title | Expected: A dialog box displaying book cover page, chapters and three buttons - (Close, View Title, Start Playlist) should be displayed
        11. Click on View Title button | Expected: User should be navigated to chapters page
        12. Click on any chapter tile | Expected: Chapter tile should expand and show all the activities inside it.
        13. Click on Guided Solutions | Expected: User should be navigated to a page where all the Guided Solutions activities are displayed with there status
        14. Hover over a video set with published status and click Published button | Expected: A menu with Publish set(disabled) and unpublish set(Enabled)
        15. Click on unpublish set option | Expected: An alert stating - Saved Successfully should be visible and the video set should be unpublished and moved to Draft section.
- [x] SHARPEN-7533
    - Title: Solution_Verify the functionality of unpublishing a solution step in a Guided Solutions set (Instructor)
    - Description: (None/Redundant with title)
    - Test Steps:
        1. Navigate to Advantage sharpen Website | Expected: The Advantage Sharpen landing page loads successfully.
        2. Enter valid registered email address | Expected: The email input field labeled "Your Email" contains a valid email address associated with a Sharpen account.
        3. Check agreement checkbox | Expected: The agreement checkbox is selected.
        4. Click "Agree & Continue" button | Expected: The button is clicked. The user is successfully navigated to the "Enter Code" screen.
        5. Enter valid 6-digit verification code received via email | Expected: The correct 6-digit code from the verification email is typed into the code input field.
        6. Click Continue or press Enter | Expected: The sign-in process is completed, and the user is redirected to the main dashboard or landing page of Advantage Sharpen.
        7. verify global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and clickable
        8. Click global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and all the items inside should be displayed
        9. Click on Library option | Expected: User should be navigated to Library page
        10. Click on a published title | Expected: A dialog box displaying book cover page, chapters and three buttons - (Close, View Title, Start Playlist) should be displayed
        11. Click on View Title button | Expected: User should be navigated to chapters page
        12. Click on any chapter tile | Expected: Chapter tile should expand and show all the activities inside it.
        13. Click on Guided Solutions | Expected: User should be navigated to a page where all the Guided Solutions activities are displayed with there status
        14. Click on eye icon on any published Guided Solutions set | Expected: Guided Solutions set should be expanded and show all the steps inside it.
        15. Click on the three dots icon on any published solution step and select 'Unpublish' | Expected: Solution step should be unpublished and status changed to 'Draft'.
- [x] SHARPEN-7532
    - Title: Solution_Verify the functionality of the search bar on the Guided solution page (Instructor)
    - Description: (None/Redundant with title)
    - Test Steps:
        1. Navigate to Advantage sharpen Website | Expected: The Advantage Sharpen landing page loads successfully.
        2. Enter valid registered email address | Expected: The email input field labeled "Your Email" contains a valid email address associated with a Sharpen account.
        3. Check agreement checkbox | Expected: The agreement checkbox is selected.
        4. Click "Agree & Continue" button | Expected: The button is clicked. The user is successfully navigated to the "Enter Code" screen.
        5. Enter valid 6-digit verification code received via email | Expected: The correct 6-digit code from the verification email is typed into the code input field.
        6. Click Continue or press Enter | Expected: The sign-in process is completed, and the user is redirected to the main dashboard or landing page of Advantage Sharpen.
        7. verify global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and clickable
        8. Click global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and all the items inside should be displayed
        9. Click on Library option | Expected: User should be navigated to Library page
        10. Click on a published title | Expected: A dialog box displaying book cover page, chapters and three buttons - (Close, View Title, Start Playlist) should be displayed
        11. Click on View Title button | Expected: User should be navigated to chapters page
        12. Click on any chapter tile | Expected: Chapter tile should expand and show all the activities inside it.
        13. Click on Guided Solutions | Expected: User should be navigated to a page where all the Guided Solutions are displayed.
        14. Search for any guided solutions set name in the search bar | Expected: Only Guided solution set with search name should be displayed.
- [x] SHARPEN-7531
    - Title: Solution_Verify that searching for a non-existent title fields no results and displays an appropriate message on Guided solution page(Instructor)
    - Description: (None/Redundant with title)
    - Test Steps:
        1. Navigate to Advantage sharpen Website | Expected: The Advantage Sharpen landing page loads successfully.
        2. Enter valid registered email address | Expected: The email input field labeled "Your Email" contains a valid email address associated with a Sharpen account.
        3. Check agreement checkbox | Expected: The agreement checkbox is selected.
        4. Click "Agree & Continue" button | Expected: The button is clicked. The user is successfully navigated to the "Enter Code" screen.
        5. Enter valid 6-digit verification code received via email | Expected: The correct 6-digit code from the verification email is typed into the code input field.
        6. Click Continue or press Enter | Expected: The sign-in process is completed, and the user is redirected to the main dashboard or landing page of Advantage Sharpen.
        7. verify global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and clickable
        8. Click global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and all the items inside should be displayed
        9. Click on Library option | Expected: User should be navigated to Library page
        10. Click on a published title | Expected: A dialog box displaying book cover page, chapters and three buttons - (Close, View Title, Start Playlist) should be displayed
        11. Click on View Title button | Expected: User should be navigated to chapters page
        12. Click on any chapter tile | Expected: Chapter tile should expand and show all the activities inside it.
        13. Click on Guided Solutions | Expected: User should be navigated to a page where all the Guided Solutions are displayed.
        14. Search for any non-existent title in the search bar | Expected: A message "No results found" should be displayed.
- [x] SHARPEN-7530
    - Title: Solution_Verify the clear search functionality of search bar on the Guided solution page (Instructor)
    - Description: (None/Redundant with title)
    - Test Steps:
        1. Navigate to Advantage sharpen Website | Expected: The Advantage Sharpen landing page loads successfully.
        2. Enter valid registered email address | Expected: The email input field labeled "Your Email" contains a valid email address associated with a Sharpen account.
        3. Check agreement checkbox | Expected: The agreement checkbox is selected.
        4. Click "Agree & Continue" button | Expected: The button is clicked. The user is successfully navigated to the "Enter Code" screen.
        5. Enter valid 6-digit verification code received via email | Expected: The correct 6-digit code from the verification email is typed into the code input field.
        6. Click Continue or press Enter | Expected: The sign-in process is completed, and the user is redirected to the main dashboard or landing page of Advantage Sharpen.
        7. verify global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and clickable
        8. Click global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and all the items inside should be displayed
        9. Click on Library option | Expected: User should be navigated to Library page
        10. Click on a published title | Expected: A dialog box displaying book cover page, chapters and three buttons - (Close, View Title, Start Playlist) should be displayed
        11. Click on View Title button | Expected: User should be navigated to chapters page
        12. Click on any chapter tile | Expected: Chapter tile should expand and show all the activities inside it.
        13. Click on Guided Solutions | Expected: User should be navigated to a page where all the Guided Solutions are displayed.
        14. Search for any guided solutions set name in the search bar | Expected: Only Guided solution set with search name should be displayed.
        15. Click on clear icon on the right side of the search bar | Expected: The search bar should be cleared and all the Guided solutions sets should be displayed.
- [x] SHARPEN-7527
    - Title: Solution_Verify the functionality of Cookie icon on Guided Solutions page (Instructor)
    - Description: (None/Redundant with title)
    - Test Steps:
        1. Navigate to Advantage sharpen Website | Expected: The Advantage Sharpen landing page loads successfully.
        2. Enter valid registered email address | Expected: The email input field labeled "Your Email" contains a valid email address associated with a Sharpen account.
        3. Check agreement checkbox | Expected: The agreement checkbox is selected.
        4. Click "Agree & Continue" button | Expected: The button is clicked. The user is successfully navigated to the "Enter Code" screen.
        5. Enter valid 6-digit verification code received via email | Expected: The correct 6-digit code from the verification email is typed into the code input field.
        6. Click Continue or press Enter | Expected: The sign-in process is completed, and the user is redirected to the main dashboard or landing page of Advantage Sharpen.
        7. verify global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and clickable
        8. Click global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and all the items inside should be displayed
        9. Click on Library option | Expected: User should be navigated to Library page
        10. Click on a published title | Expected: A dialog box displaying book cover page, chapters and three buttons - (Close, View Title, Start Playlist) should be displayed
        11. Click on View Title button | Expected: User should be navigated to chapters page
        12. Click on any chapter tile | Expected: Chapter tile should expand and show all the activities inside it.
        13. Click on Guided Solutions | Expected: User should be navigated to a page where all the Guided Solutions are displayed.
        14. Go to the Cookie Settings icon and click | Expected: A green color cookie icon should be visible at bottom left and a cookie dialog box should open on click and the green color should change into X icon.
- [x] SHARPEN-7526
    - Title: Solution_Verify that a user can rearrange Guided Solutions set (Instructor)
    - Description: (None/Redundant with title)
    - Test Steps:
        1. Navigate to Advantage sharpen Website | Expected: The Advantage Sharpen landing page loads successfully.
        2. Enter valid registered email address | Expected: The email input field labeled "Your Email" contains a valid email address associated with a Sharpen account.
        3. Check agreement checkbox | Expected: The agreement checkbox is selected.
        4. Click "Agree & Continue" button | Expected: The button is clicked. The user is successfully navigated to the "Enter Code" screen.
        5. Enter valid 6-digit verification code received via email | Expected: The correct 6-digit code from the verification email is typed into the code input field.
        6. Click Continue or press Enter | Expected: The sign-in process is completed, and the user is redirected to the main dashboard or landing page of Advantage Sharpen.
        7. verify global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and clickable
        8. Click global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and all the items inside should be displayed
        9. Click on Library option | Expected: User should be navigated to Library page
        10. Click on a published title | Expected: A dialog box displaying book cover page, chapters and three buttons - (Close, View Title, Start Playlist) should be displayed
        11. Click on View Title button | Expected: User should be navigated to chapters page
        12. Click on any chapter tile | Expected: Chapter tile should expand and show all the activities inside it.
        13. Click on Guided Solutions | Expected: User should be navigated to a page where all the Guided Solutions are displayed.
        14. Drag and drop any Guided Solution set to a new position | Expected: The Guided Solution set should be rearranged to the new position.
- [ ] SHARPEN-7529 (Not in filter/To be Automated)
- [ ] SHARPEN-7528 (Not in filter/To be Automated)
- [x] SHARPEN-7525
    - Title: Solution_Verify that a user can rearrange Solution steps inside a Guided Solutions set (Instructor)
    - Description: (None/Redundant with title)
    - Test Steps:
        1. Navigate to Advantage sharpen Website | Expected: The Advantage Sharpen landing page loads successfully.
        2. Enter valid registered email address | Expected: The email input field labeled "Your Email" contains a valid email address associated with a Sharpen account.
        3. Check agreement checkbox | Expected: The agreement checkbox is selected.
        4. Click "Agree & Continue" button | Expected: The button is clicked. The user is successfully navigated to the "Enter Code" screen.
        5. Enter valid 6-digit verification code received via email | Expected: The correct 6-digit code from the verification email is typed into the code input field.
        6. Click Continue or press Enter | Expected: The sign-in process is completed, and the user is redirected to the main dashboard or landing page of Advantage Sharpen.
        7. verify global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and clickable
        8. Click global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and all the items inside should be displayed
        9. Click on Library option | Expected: User should be navigated to Library page
        10. Click on a published title | Expected: A dialog box displaying book cover page, chapters and three buttons - (Close, View Title, Start Playlist) should be displayed
        11. Click on View Title button | Expected: User should be navigated to chapters page
        12. Click on any chapter tile | Expected: Chapter tile should expand and show all the activities inside it.
        13. Click on Guided Solutions | Expected: User should be navigated to a page where all the Guided Solutions activities are displayed with there status.
        14. Select a Guided Solutions set and Hover over a Solution step and Drag the step from the left side from drag handle and drop it on the position where you want it to be | Expected: User should be able to drag and drop the Solution step and a saved successfully alert should be displayed.
- [x] SHARPEN-7524
    - Title: Solution_Verify that published Guided Solutions activities shows a green mark (Instructor)
    - Description: (None/Redundant with title)
    - Test Steps:
        1. Navigate to Advantage sharpen Website | Expected: The Advantage Sharpen landing page loads successfully.
        2. Enter valid registered email address | Expected: The email input field labeled "Your Email" contains a valid email address associated with a Sharpen account.
        3. Check agreement checkbox | Expected: The agreement checkbox is selected.
        4. Click "Agree & Continue" button | Expected: The button is clicked. The user is successfully navigated to the "Enter Code" screen.
        5. Enter valid 6-digit verification code received via email | Expected: The correct 6-digit code from the verification email is typed into the code input field.
        6. Click Continue or press Enter | Expected: The sign-in process is completed, and the user is redirected to the main dashboard or landing page of Advantage Sharpen.
        7. verify global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and clickable
        8. Click global navigation dropdown button | Expected: Global navigation Dropdown button should be visible and all the items inside should be displayed
        9. Click on Library option | Expected: User should be navigated to Library page
        10. Click on a published title | Expected: A dialog box displaying book cover page, chapters and three buttons - (Close, View Title, Start Playlist) should be displayed
        11. Click on View Title button | Expected: User should be navigated to chapters page
        12. Click on any chapter tile | Expected: Chapter tile should expand and show all the activities inside it.
        13. Click on Guided Solutions | Expected: User should be navigated to a page where all the Guided Solutions activities are displayed with there status.
        14. Look for the published Guided Solutions activities | Expected: A green checkmark or mark should be displayed on the published activities.
