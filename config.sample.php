<?php
// Copy this file to config.php on the server and fill in the password.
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
