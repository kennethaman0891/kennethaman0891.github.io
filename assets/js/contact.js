/* =========================================================
 * contact.js - AJAX form submission (contact + enquiry)
 * Handles every form with class "ajax-form".
 *
 * Two modes, configured by assets/js/form-config.js:
 *   - "server" (local/XAMPP): posts to api/contact.php
 *   - "static" (GitHub Pages): posts to a hosted endpoint
 *     (Web3Forms / Formspree). Falls back to a prefilled
 *     mailto: draft when no endpoint is configured.
 * ========================================================= */

(function () {
    'use strict';

    var config = window.PORTFOLIO_FORM_CONFIG || {};
    var isStatic = config.mode === 'static';
    var fallbackEmail = config.fallbackEmail || 'kennethaman03@gmail.com';

    function showAlert(alertBox, type, message, errors) {
        if (!alertBox) {
            return;
        }
        alertBox.className = 'mt-3 alert alert-' + type;
        alertBox.textContent = '';

        if (Array.isArray(errors) && errors.length > 0) {
            var p = document.createElement('p');
            p.className = 'mb-2';
            p.textContent = message;
            alertBox.appendChild(p);

            var ul = document.createElement('ul');
            ul.className = 'mb-0';
            errors.forEach(function (err) {
                var li = document.createElement('li');
                li.textContent = String(err);
                alertBox.appendChild(li);
            });
            alertBox.appendChild(ul);
        } else {
            alertBox.textContent = message;
        }

        alertBox.classList.remove('d-none');
        alertBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function buildMailtoDraft(formData) {
        var name = formData.get('name') || '';
        var email = formData.get('email') || '';
        var phone = formData.get('phone') || '';
        var service = formData.get('project_type') || '';
        var message = formData.get('message') || '';
        var source = formData.get('source') || 'enquiry';

        var subject = '[Portfolio ' + source + '] ' + (service || 'New enquiry') + ' — ' + name;
        var body = [
            'Name: ' + name,
            'Email: ' + email,
            'Phone: ' + phone,
            'Service: ' + service,
            '',
            String(message)
        ].join('\n');

        return 'mailto:' + fallbackEmail
            + '?subject=' + encodeURIComponent(subject)
            + '&body=' + encodeURIComponent(body);
    }

    var forms = document.querySelectorAll('.ajax-form');

    Array.prototype.forEach.call(forms, function (form) {
        var alertBox = form.parentElement.querySelector('.form-alert');
        var submitBtn = form.querySelector('button[type="submit"]');
        var defaultBtnHtml = submitBtn ? submitBtn.innerHTML : '';
        var loadingLabel = form.getAttribute('data-loading') || 'Sending...';

        function setLoading(loading) {
            if (!submitBtn) {
                return;
            }
            if (loading) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>' + loadingLabel;
            } else {
                submitBtn.disabled = false;
                submitBtn.innerHTML = defaultBtnHtml;
            }
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            if (!form.checkValidity()) {
                form.classList.add('was-validated');
                showAlert(alertBox, 'danger', 'Please fill in all required fields correctly.');
                return;
            }

            var formData = new FormData(form);

            // The CSRF token only exists on the PHP backend.
            formData.delete('csrf_token');

            // Static hosting with no form endpoint configured:
            // hand off to the visitor's mail client instead of failing.
            if (isStatic && !config.endpoint) {
                showAlert(alertBox, 'info', 'Online submission is not configured yet. Send the same details by email instead:');

                if (alertBox) {
                    var draft = document.createElement('p');
                    draft.className = 'mb-0 mt-2';
                    var draftLink = document.createElement('a');
                    draftLink.href = buildMailtoDraft(formData);
                    draftLink.className = 'alert-link';
                    draftLink.textContent = 'Open a pre-filled email draft';
                    draft.appendChild(draftLink);
                    alertBox.appendChild(draft);

                    var direct = document.createElement('p');
                    direct.className = 'mb-0 mt-1 small';
                    direct.textContent = 'Or write to ' + fallbackEmail + ' directly.';
                    alertBox.appendChild(direct);
                }
                return;
            }

            var requestUrl = isStatic ? config.endpoint : 'api/contact';

            if (isStatic) {
                if (config.accessKey) {
                    formData.append('access_key', config.accessKey);
                }
                formData.append('subject', 'Portfolio enquiry from ' + (formData.get('name') || 'website visitor'));
                formData.append('from_name', 'kennethaman0891.github.io');
            }

            setLoading(true);
            if (alertBox) {
                alertBox.classList.add('d-none');
            }

            fetch(requestUrl, {
                method: 'POST',
                body: formData,
                headers: { 'X-Requested-With': 'XMLHttpRequest' }
            })
                .then(function (response) {
                    // Always try to parse JSON, even on error status
                    return response.text().then(function (text) {
                        var data;
                        try {
                            data = JSON.parse(text);
                        } catch (err) {
                            data = { success: false, message: 'Invalid response from server.' };
                        }
                        return { ok: response.ok, status: response.status, data: data, text: text };
                    });
                })
                .then(function (result) {
                    setLoading(false);

                    var succeeded = result.ok && result.data &&
                        (result.data.success === true || result.data.ok === true);

                    if (succeeded) {
                        form.reset();
                        form.classList.remove('was-validated');
                        showAlert(alertBox, 'success', result.data.message || 'Your message has been sent!');
                        return;
                    }

                    // Show meaningful error message
                    var errorMsg = 'Something went wrong. ';
                    var errorList = null;

                    if (result.data && Array.isArray(result.data.errors) && result.data.errors.length > 0) {
                        errorList = result.data.errors.map(function (entry) {
                            return typeof entry === 'string' ? entry : (entry.message || 'Invalid field');
                        });
                    }

                    if (result.data && result.data.message) {
                        errorMsg += result.data.message;
                    } else if (result.status === 422) {
                        errorMsg = 'Please fix the validation errors below.';
                    } else if (result.status === 429) {
                        errorMsg = 'Too many messages sent. Please try again in an hour.';
                    } else if (result.status === 405) {
                        errorMsg = 'Method not allowed. Please use the form to submit.';
                    } else {
                        errorMsg += 'Please try again later.';
                    }

                    if (errorList && errorList.length === 0) {
                        errorList = null;
                    }

                    showAlert(alertBox, 'danger', errorMsg, errorList);
                })
                .catch(function () {
                    setLoading(false);
                    showAlert(alertBox, 'danger', 'Network error. Please check your connection and try again.');
                });
        });
    });
})();
