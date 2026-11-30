const maxAttachmentBytes = 10_000_000;

for (const form of document.querySelectorAll('.contact-form')) {
  const attachment = form.querySelector('input[type="file"]');
  const error = form.querySelector('.contact-file-error');
  const whatsapp = form.querySelector('[data-contact-whatsapp]');

  function checkAttachments() {
    const bytes = Array.from(attachment.files).reduce((total, file) => total + file.size, 0);
    const message = bytes > maxAttachmentBytes
      ? 'Attachments exceed 10 MB. Remove a file or include a share link in your message.'
      : '';
    attachment.setCustomValidity(message);
    error.textContent = message;
    error.hidden = !message;
  }

  attachment.addEventListener('change', checkAttachments);
  whatsapp.addEventListener('click', (event) => {
    if (!form.reportValidity()) {
      event.preventDefault();
      return;
    }
    const lines = [form.dataset.whatsappTitle];
    for (const field of form.querySelectorAll('[data-label]:not([type="file"])')) {
      if (field.value.trim()) lines.push(`${field.dataset.label}: ${field.value.trim()}`);
    }
    if (attachment.files.length) lines.push('I will attach the files in WhatsApp.');
    const url = new URL('https://wa.me/256775251445');
    url.searchParams.set('text', lines.join('\n'));
    whatsapp.href = url.href;
  });
}
