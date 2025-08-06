# Manual Testing Instructions for Model Creation Feature

## Prerequisites
1. Ensure you have a valid Supabase connection configured
2. Make sure you have admin access to the admin dashboard
3. The application should be running (`npm run dev`)

## Test Steps

### 1. Access Admin Dashboard
1. Navigate to `/admin` in your browser
2. Verify you can see the "Admin Dashboard" page with two tabs: "Battles" and "Models"

### 2. Test Model Creation Form
1. Click on the "Models" tab
2. Verify you see a "Create New Model" form at the top with the following fields:
   - Model Name (required)
   - Display Name (required) 
   - Organization (required)
   - Logo URL (optional)
   - Description (optional)
   - Website URL (optional)
   - Category (dropdown with options)

### 3. Test Form Validation
1. Try submitting the form without filling required fields
2. Verify that HTML5 validation prevents submission
3. Try entering invalid URLs in the Logo URL and Website URL fields
4. Verify URL validation works

### 4. Test Successful Model Creation
1. Fill out the form with valid data:
   - Model Name: `test-model-${Date.now()}`
   - Display Name: `Test Model`
   - Organization: `Test Organization`
   - Logo URL: `https://via.placeholder.com/32x32.png`
   - Description: `This is a test model for validation`
   - Website URL: `https://example.com`
   - Category: Select any option from dropdown

2. Click "Create Model"
3. Verify the form shows "Creating Model..." loading state
4. After successful creation:
   - Form should reset to empty values
   - Model should appear in the models table below
   - New model should have a default ELO rating of 1200

### 5. Test Model Appears in BattleManager
1. Go to the "Battles" tab
2. Check the model dropdown selectors (Model A, Model B, etc.)
3. Verify your newly created model appears in the dropdown options
4. The model should be selectable for battle creation

### 6. Test Error Handling
1. Try creating a model with a duplicate name
2. Verify appropriate error message is displayed
3. Verify the form doesn't reset on error

## Expected Behavior
- ✅ Model creation form renders correctly
- ✅ Form validation works for required fields and URLs
- ✅ Successful model creation resets form and refreshes data
- ✅ New model appears in models table with ELO rating
- ✅ New model is immediately available in BattleManager dropdowns
- ✅ Error messages display appropriately on failures
- ✅ Loading states work during form submission

## Database Verification
If you have database access, verify:
1. New record in `models` table with correct data
2. New record in `elo_ratings` table with default values:
   - rating: 1200
   - games_played: 0
   - wins: 0
   - losses: 0
   - win_rate: 0
   - uncertainty: 350

## Troubleshooting
- If models don't appear in BattleManager: Check that `/api/models` endpoint returns the new model
- If form doesn't submit: Check browser console for JavaScript errors
- If database errors occur: Check Supabase logs and ensure proper permissions are set