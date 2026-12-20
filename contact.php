<?php
declare(strict_types=1);

/*
 * Ghaam Technologies: enquiry form handler.
 * Receives the enquiry dialog's POST, validates it and emails it through SMTP with PHPMailer.
 * Mail settings live in config.php (copy config.sample.php); never commit that file.
 * The file is looked for one folder ABOVE this one first (outside public_html, so it can never be
 * fetched from a browser), then next to this script as a fallback.
 */

use PHPMailer\PHPMailer\PHPMailer;

require __DIR__ . '/phpmailer/Exception.php';
require __DIR__ . '/phpmailer/PHPMailer.php';
require __DIR__ . '/phpmailer/SMTP.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const TOPICS = ['General enquiry', 'Education technology', 'Software and AI products', 'Technology services'];
const RATE_LIMIT = 5;        // enquiries per visitor per hour
const RATE_WINDOW = 3600;

function respond(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function clean_line(string $s): string
{
    return trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $s) ?? '');
}

function within_rate_limit(string $ip): bool
{
    $file = sys_get_temp_dir() . '/ghaam-rl-' . hash('sha256', $ip);
    $now = time();
    $fh = @fopen($file, 'c+');
    if (!$fh) return true;                       // never block a real visitor on a disk problem
    flock($fh, LOCK_EX);
    $times = array_filter(array_map('intval', explode("\n", (string) stream_get_contents($fh))),
        fn ($t) => $t > $now - RATE_WINDOW);
    $ok = count($times) < RATE_LIMIT;
    if ($ok) $times[] = $now;
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, implode("\n", $times));
    flock($fh, LOCK_UN);
    fclose($fh);
    return $ok;
}

/** Sends the enquiry through the mailbox's SMTP server using PHPMailer (see phpmailer/VERSION). */
function send_mail(array $c, string $subject, string $body, string $replyTo): void
{
    $mail = new PHPMailer(true);          // true: throw exceptions on failure
    $mail->isSMTP();
    $mail->Host       = $c['smtp_host'];
    $mail->Port       = (int) $c['smtp_port'];
    $mail->SMTPAuth   = true;
    $mail->Username   = $c['smtp_user'];
    $mail->Password   = $c['smtp_password'];
    $secure = $c['smtp_secure'] ?? 'ssl';
    if ($secure === 'none') {             // plain SMTP: only for a mail server on this machine (local testing)
        $mail->SMTPSecure  = '';
        $mail->SMTPAutoTLS = false;
    } else {
        $mail->SMTPSecure = $secure === 'tls' ? PHPMailer::ENCRYPTION_STARTTLS : PHPMailer::ENCRYPTION_SMTPS;
    }
    $mail->Timeout    = 15;
    $mail->CharSet    = 'UTF-8';
    $mail->Encoding   = PHPMailer::ENCODING_BASE64;   // safe for every mail server, including non-ASCII names
    $mail->setFrom($c['from_email'], $c['from_name']);
    $mail->addAddress($c['to_email']);
    $mail->addReplyTo($replyTo);
    $mail->isHTML(false);
    $mail->Subject = $subject;
    $mail->Body    = $body;
    $mail->send();
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['ok' => false, 'error' => 'method']);
}

// Honeypot: real visitors never see or fill this field. Pretend success so bots learn nothing.
if (trim((string) ($_POST['website'] ?? '')) !== '') respond(200, ['ok' => true]);

$topic  = (string) ($_POST['topic'] ?? '');
$sender = clean_line((string) ($_POST['sender'] ?? ''));
$email  = clean_line((string) ($_POST['email'] ?? ''));
$goals  = trim(str_replace("\r\n", "\n", (string) ($_POST['goals'] ?? '')));

if (!in_array($topic, TOPICS, true)) $topic = 'General enquiry';
if (mb_strlen($sender) > 120) respond(422, ['ok' => false, 'error' => 'sender']);
if ($email === '' || mb_strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) respond(422, ['ok' => false, 'error' => 'email']);
if ($goals === '' || mb_strlen($goals) > 2500) respond(422, ['ok' => false, 'error' => 'goals']);

$ip = (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
if (!within_rate_limit($ip)) respond(429, ['ok' => false, 'error' => 'rate']);

$config = null;
foreach ([__DIR__ . '/../config.php', __DIR__ . '/config.php'] as $configFile) {
    if (!is_file($configFile)) continue;
    $candidate = @include $configFile;
    if (is_array($candidate) && ($candidate['smtp_password'] ?? '') !== '') {
        $config = $candidate;
        break;
    }
}
if ($config === null) {
    error_log('ghaam contact.php: config.php is missing or has no smtp_password');
    respond(500, ['ok' => false, 'error' => 'config']);
}

$subject = 'Website enquiry: ' . $topic;
$body = implode("\n", [
    'New enquiry from the Ghaam Technologies website',
    '',
    'Interest: ' . $topic,
    'Name / organisation: ' . ($sender !== '' ? $sender : '(not given)'),
    'Reply to: ' . $email,
    '',
    $goals,
    '',
]);

try {
    send_mail($config, $subject, $body, $email);
} catch (Throwable $e) {
    error_log('ghaam contact.php: ' . $e->getMessage());   // the server's reply is logged; the password is never part of it
    respond(502, ['ok' => false, 'error' => 'send']);
}
respond(200, ['ok' => true]);
