function escapeText(text: string) {
  return text.replace(/[\\,;]/g, token => '\\' + token).replace(/\r?\n/g, '\\n')
}

// RFC 5545 §3.1 limits physical lines by UTF-8 bytes, not JS string length.
function fold(line: string) {
  const encoder = new TextEncoder()
  let bytes = 0, output = ''
  for (const char of line) {
    const size = encoder.encode(char).length
    if (bytes + size > 75) {
      output += '\r\n '
      bytes = 1
    }
    output += char
    bytes += size
  }
  return output
}

type Reminder = {
  id: string
  title: string
  description: string
  date: string
  nextDate: string
  city: string
  source: string
  trigger: '-PT15H' | '-PT63H' | 'PT8H'
}

export function calendarText(event: Reminder) {
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SANKH//Festival Calendar//EN',
    'BEGIN:VEVENT',
    'UID:' + event.id + '@sankh.local',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z'),
    'DTSTART;VALUE=DATE:' + event.date.replaceAll('-', ''),
    'DTEND;VALUE=DATE:' + event.nextDate.replaceAll('-', ''),
    'SUMMARY:' + escapeText(event.title),
    'DESCRIPTION:' + escapeText(event.description + '\n' + event.city + ' · IST'),
    'URL:' + event.source,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:' + escapeText(event.title),
    'TRIGGER:' + event.trigger,
    'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].map(fold).join('\r\n') + '\r\n'
}
