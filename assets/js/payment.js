/* =========================================================
    Kenneth Aman — Portfolio JavaScript
    Contact form functionality
======================================================= */

(function () {
    'use strict';

    var form = document.getElementById('contactForm');
    if (!form) {
        return;
    }

    var alertBox = form.querySelector('.form-alert');
    var nameInput = document.getElementById('name');
    var emailInput = document.getElementById('email');
    var phoneInput = document.getElementById('phone');
    var projectTypeSelect = document.getElementById('project_type');
    var messageTextarea = document.getElementById('message');

    function showAlert(type, message) {
        if (!alertBox) {
            return;
        }
        alertBox.className = 'mt-3 alert alert-' + type;
        alertBox.textContent = message;
        alertBox.classList.remove('d-none');
        alertBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            showAlert('danger', 'Please enter your name, email, and a message.');
            return;
        }

        var formData = new FormData(form);
        formData.append('action', 'contact');

        fetch('api/contact', {
            method: 'POST',
            body: formData,
            headers: { 'X-Requested-With': 'XMLHttpRequest' }
        })
            .then(function (response) {
                return response.json().then(function (data) {
                    return { ok: response.ok, data: data };
                });
            })
            .then(function (result) {
                if (!result.ok || !result.data.success) {
                    showAlert('danger', result.data.message || 'Something went wrong. Please try again.');
                    return;
                }

                showAlert('success', result.data.message || 'Message sent successfully!');
                form.reset();
                form.classList.remove('was-validated');
            })
            .catch(function () {
                showAlert('danger', 'Network error. Please check your connection and try again.');
            });
    });
})();