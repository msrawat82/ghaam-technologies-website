<?php
// Copy this file to config.php and fill in the password. Best place: one folder ABOVE public_html/
// (outside the web folder). contact.php also accepts it next to contact.php as a fallback.
// config.php is listed in .gitignore and must never be committed.
return [
    'smtp_host'     => 'smtp.hostinger.com',
    'smtp_port'     => 465,
    'smtp_secure'   => 'ssl',               // 'ssl' for port 465, 'tls' for port 587 ('none' is for local testing only)
    'smtp_user'     => 'noreply@ghaamlabs.com',
    'smtp_password' => '',                  // the mailbox password (set on the server only)
    'from_email'    => 'noreply@ghaamlabs.com',
    'from_name'     => 'Ghaam Technologies website',
    'to_email'      => 'contact@ghaamlabs.com',
];
