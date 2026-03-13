// Types from @postman/test-script-types-plugin are available

// Parse the response body as JSON
const responseBodyJson = pm.response.json();

// Check that the status code is 201
pm.test('Status code is 201', function () {
  pm.response.to.have.status(201);
});

// Check that the response has a property 'success' set to true
pm.test('Response has success property set to true', function () {
  pm.expect(responseBodyJson.success).to.be.true;
});

// Check that the response has a data property with student details
pm.test('Response has data property with student', function () {
  pm.expect(responseBodyJson).to.have.property('data');
  pm.expect(responseBodyJson.data).to.have.property('id');
  pm.expect(responseBodyJson.data).to.have.property('student_number');
  pm.expect(responseBodyJson.data).to.have.property('first_name');
  pm.expect(responseBodyJson.data).to.have.property('last_name');
  pm.expect(responseBodyJson.data).to.have.property('course');
  pm.expect(responseBodyJson.data).to.have.property('year_level');
});

// Store the created student ID for later use
if (responseBodyJson.success && responseBodyJson.data && responseBodyJson.data.id) {
  pm.environment.set('studentId', responseBodyJson.data.id);
}