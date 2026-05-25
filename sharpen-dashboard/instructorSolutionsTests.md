# Instructor Solutions Regression Test Database

## Batch 1: SHARPEN-7549 to SHARPEN-7539

### 1. SHARPEN-7549: Solution_Verify the functionality of Cookie icon on Guided Solutions page (Instructor)
| # | Step Action | Test Data | Expected Result |
|---|---|---|---|
| 1-6 | Sign in to Advantage Sharpen | | User is navigated to the People page. |
| 7 | Click global navigation dropdown | | Dropdown items visible. |
| 8 | Click on Library option | | Navigated to Library page. |
| 9 | Click on any book title | | Book details dialog displayed. |
| 10 | Click on View title button | | Navigated to chapters page. |
| 11 | Click on any chapter tile | | Activities displayed. |
| 12 | Click on Guided Solutions | | Navigated to Guided Solutions activities page. |
| 13 | Click the Cookie Settings icon | | Green cookie icon visible; clicking it opens the cookie dialog box. |
| 14 | Check the cookie settings | | Settings match previous selection. |
| 15 | Click the "X" icon | | Dialog box closes. |

## Batch 2: SHARPEN-7538 to SHARPEN-7524

### 11. SHARPEN-7538: Solution_Verify the functionality of create button on Guided Solutions page (Instructor)
*   **Duplicate Note:** Similar to SHARPEN-7543.
*   **Steps:** Same UI navigation as Batch 1. Verify Create button is functional.

### 12. SHARPEN-7534: Solution_Verify the functionality of unpublishing a Guided Solutions set (Instructor)
*   **Objective:** Verify unpublishing a full set.
*   **Step 13:** Hover over a published Guided Solutions tile and click the Published button.
*   **Step 14:** Select "Unpublish all sets" from the dropdown.
*   **Expected Result:** Set status changes to Draft; "saved successfully" toast appears.

### 13. SHARPEN-7533: Solution_Verify the functionality of unpublishing a solution step in a Guided Solutions set (Instructor)
*   **Objective:** Verify unpublishing an individual step.
*   **Step 13:** Open a Guided Solution set and hover over a published step.
*   **Step 14:** Click the Published button and select "Unpublish step".
*   **Expected Result:** Step status changes to Draft; "saved successfully" toast appears.

### 14. SHARPEN-7532: Solution_Verify the functionality of search bar on Guided Solution page (Instructor)
*   **Objective:** Verify searching for a valid Guided Solution.
*   **Step 13:** Enter a valid keyword in the search bar on the Guided Solutions page.
*   **Expected Result:** Relevant search results are displayed.

### 15. SHARPEN-7531: Solution_Verify that "No results found" message appears when user searches for non-existent Guided Solution (Instructor)
*   **Objective:** Verify error message for invalid search.
*   **Step 13:** Enter an invalid keyword in the search bar.
*   **Expected Result:** "No results found" message is displayed (Note: verify if this is bugged like Library search).

### 16. SHARPEN-7530: Solution_Verify the functionality of clear search on Guided Solution page (Instructor)
*   **Objective:** Verify the "X" button in the search bar.
*   **Step 13:** Perform a search and then click the clear (X) icon in the search bar.
*   **Expected Result:** Search input is cleared and all items are displayed again.

### 17. SHARPEN-7527: Solution_Verify the functionality of Cookie icon on Guided Solutions page (Instructor)
*   **Duplicate Note:** Same as SHARPEN-7549.

### 18. SHARPEN-7526: Solution_Verify that a user can rearrange Guided Solutions set (Instructor)
*   **Duplicate Note:** Same as SHARPEN-7548.

### 19. SHARPEN-7525: Solution_Verify that a user can rearrange Solution steps inside a Guided Solutions set (Instructor)
*   **Duplicate Note:** Same as SHARPEN-7547.

### 20. SHARPEN-7524: Solution_Verify that published Guided Solutions activities shows a green mark (Instructor)
*   **Duplicate Note:** Same as SHARPEN-7546.

### 2. SHARPEN-7548: Solution_Verify that a user can rearrange Guided Solutions set (Instructor)
*   **Objective:** Verify drag-and-drop for sets.
*   **Steps 1-12:** Same as SHARPEN-7549.
*   **Step 13:** Hover over a Guided Solutions set and Drag the tile from the left side drag handle and drop it on the target position.
*   **Expected Result:** "saved successfully" alert displayed.

### 3. SHARPEN-7547: Solution_Verify that a user can rearrange Solution steps inside a Guided Solutions set (Instructor)
*   **Objective:** Verify drag-and-drop for individual steps.
*   **Steps 1-12:** Same as SHARPEN-7549.
*   **Step 13:** Hover over a Solution step inside a Guided Solution set and Drag the tile from the left side drag handle and drop it on the target position.
*   **Expected Result:** "saved successfully" alert displayed.

### 4. SHARPEN-7546: Solution_Verify that published Guided Solutions activities shows a green mark (Instructor)
*   **Objective:** Verify green checkmark for published content.
*   **Steps 1-12:** Same as SHARPEN-7549.
*   **Step 13:** Verify published Guided Solutions.
*   **Expected Result:** Published activity shows a green mark.

### 5. SHARPEN-7544: Solution_Verify that filter functionality on Guided Solutions sets (Instructor)
*   **Objective:** Verify "All publishing", "Published", and "Draft" filters.
*   **Steps 1-13:** Same as SHARPEN-7549 (Step 10: Click on a published title).
*   **Step 14-17:** Click Filter button and verify "Published", "Draft", and "All Publishing" show correct items.

### 6. SHARPEN-7543: Solution_Verify that create button should not be disabled on Guided Solutions page (Instructor)
*   **Objective:** Verify "Create" button accessibility.
*   **Steps 1-12:** Same as SHARPEN-7549.
*   **Step 13:** Verify the Create button on the Guided Solutions page.
*   **Expected Result:** The Create button should not be disabled.

### 7. SHARPEN-7542: Solution_Verify the functionality of published button on a published Guided Solutions (Instructor)
*   **Objective:** Verify the state of the "Published" button for published content.
*   **Steps 1-12:** Same as SHARPEN-7549.
*   **Step 13:** Hover over a Guided Solutions tile and click the Published button.
*   **Expected Result:** "Publish all sets" and "Unpublish all sets" options displayed but disabled.

### 8. SHARPEN-7541: Solution_Verify hover functionality on Guided Solutions tile (Instructor)
*   **Objective:** Verify UI elements on hover.
*   **Steps 1-12:** Same as SHARPEN-7549.
*   **Step 13:** Hover over a Guided Solutions tile.
*   **Expected Result:** Publishing date, publisher name, status button, down arrow, and index icon visible.

### 9. SHARPEN-7540: Solution_Verify that the user can click eye icon in draft Guided Solutions (Instructor)
*   **Objective:** Verify eye icon functionality for draft content.
*   **Steps 1-12:** Same as SHARPEN-7549.
*   **Step 13:** Hover on a Draft Guided Solutions tile and click the eye icon.
*   **Expected Result:** A dialog box displaying book cover, chapters, and action buttons appear.

### 10. SHARPEN-7539: Solution_Verify that the user can click eye icon in published Guided Solutions (Instructor)
*   **Objective:** Verify eye icon functionality for published content (Solution player).
*   **Steps 1-13:** Same as SHARPEN-7549.
*   **Step 14:** Hover over a published solution step and click the eye icon.
*   **Expected Result:** Eye icon is enabled; clicking redirects to Solution player.
