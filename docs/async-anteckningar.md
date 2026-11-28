# Why should we use a "fake" fetch for testing instead of the real one?

Because the test should control the request and response in details to be able to test all the boundary cases, so we need to mock the fetch.

# Network testing

1. Offline: cannot load the page
2. 3G: Can see the steps of showing page basic content, loading text, showing cards, and cards with images.
3. finns-inte.json: See error message
   ```
   Något gick fel: Unexpected token '<', "<!DOCTYPE "... is not valid JSON
   ```
4. Emtpy: See message
   ```
   Inga rätter hittades.
   ```
