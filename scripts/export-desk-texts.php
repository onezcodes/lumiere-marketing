<?php
// The Tarot Desk's Burmese texts, exported from the app's code. Raise DESK_TEXTS_VERSION in TarotDesk.jsx after a new export.
// Usage: php scripts/export-desk-texts.php ../lumiere > public/tarot/desk.json
$services = $argv[1].'/web/app/Modules/Content/Services/';
require $services.'TarotMeanings.php';
require $services.'TarotDraws.php';
use App\Modules\Content\Services\TarotDraws as D;
use App\Modules\Content\Services\TarotMeanings as T;

$topics = array_flip(['general', 'love', 'career', 'money']);
echo json_encode([
    'upright' => array_values(T::UPRIGHT),
    'reversed' => array_values(T::REVERSED),
    'headlines' => array_intersect_key(T::HEADLINES, $topics),
    'suits' => array_map(fn (array $lines) => array_intersect_key($lines, $topics), T::SUIT_LINES),
    'patterns' => T::PATTERNS,
    'topics' => array_map(fn (string $key) => ['key' => $key, 'en' => D::TOPIC_NAMES[$key], 'my' => D::TOPIC_NAMES_MY[$key]], array_keys($topics)),
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
