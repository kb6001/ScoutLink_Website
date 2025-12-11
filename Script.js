document.addEventListener('DOMContentLoaded', function() {
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      const form = e.target;
      const data = {
        name: form.name.value,
        surname: form.surname.value,
        sports: form.sports.value,
        email: form.email.value,
        dob: form.dob.value,
        idnumber: form.idnumber.value,
        school: form.school.value,
        grade: form.grade.value,
        city: form.city.value,
        province: form.province.value,
        password: form.password.value,
        usertype: form.usertype.value
      };
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      alert(result.message || result.error);
    });
  }
});
