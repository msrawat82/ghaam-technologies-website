# Enquiry form: email setup (Hostinger)

The enquiry dialog posts to `contact.php`, which emails the enquiry to **contact@ghaamlabs.com**
from **noreply@ghaamlabs.com** over SMTP, using PHPMailer 7.5.0 (bundled in `phpmailer/`, LGPL-2.1, from the official
release at github.com/PHPMailer/PHPMailer). It needs PHP 7.4 or newer; Hostinger provides this.

## One-time setup on Hostinger
1. In hPanel, open **Emails** and create the mailbox `noreply@ghaamlabs.com` (and make sure `contact@ghaamlabs.com` exists).
2. Deploy the repository to `public_html/`. The site now lives at the repository root, so `index.html`, `contact.php`, `.htaccess` and the `phpmailer/` folder sit directly in `public_html/`.
3. In `public_html/`, copy `config.sample.php` to `config.php` (File Manager), open it and type the `noreply@` mailbox password into `smtp_password`.
   Never commit `config.php`; it is already in `.gitignore`.
4. Open the live site, send one enquiry from the dialog and check that it arrives in the `contact@` inbox.

## Defaults and limits
- SMTP: `smtp.hostinger.com`, port 465, SSL. Change them in `config.php` if Hostinger shows different settings.
- Spam protection: a hidden honeypot field and a limit of 5 enquiries per visitor per hour.
- Errors are written to PHP's error log, never shown to visitors. Passwords are never logged.
- Running the site locally with `Open Website.command` serves static files only, so sending fails there and the dialog says so.
  The "Download brief" button still works.

## Updating PHPMailer
Download a newer release from github.com/PHPMailer/PHPMailer, then replace `PHPMailer.php`, `SMTP.php`,
`Exception.php`, `LICENSE` and `VERSION` in `phpmailer/`.
