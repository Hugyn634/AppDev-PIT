// Types from @postman/test-script-types-plugin are available

// Parse the response body as JSON
const responseBodyJson = pm.response.json();

// Check that the status code is 200
pm.test('Status code is 200', function () {
  pm.response.to.have.status(200);
});

// Check that the response has a property 'success' set to true
pm.test('Response has success property set to true', function () {
  pm.expect(responseBodyJson.success).to.be.true;
});

// Check that the response has a message property
pm.test('Response has message property', function () {
  pm.expect(responseBodyJson).to.have.property('message');
  pm.expect(responseBodyJson.message).to.include('deleted successfully');
});