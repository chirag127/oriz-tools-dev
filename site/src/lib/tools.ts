export interface Step { title: string; text: string }
export interface Faq { question: string; answer: string }
export interface DevTool {
  id: string
  name: string
  tagline: string
  description: string
  steps: Step[]
  faqs: Faq[]
  related: string[]
}

export const BASE = '/tools/dev/'
export const toolHref = (id: string) => `${BASE}${id}/`

const privacyFaq = (what: string): Faq => ({
  question: 'Is my data uploaded anywhere?',
  answer: `No. ${what} runs in your browser tab. Nothing is sent to a server, and you can use it offline after the page loads.`,
})

export const TOOLS: DevTool[] = [
  {
    id: 'json', name: 'JSON formatter and viewer', tagline: 'Format, validate, minify, sort and repair JSON.',
    description: 'Free JSON formatter and validator. Beautify, minify, sort keys and repair broken JSON in your browser.',
    steps: [
      { title: 'Paste JSON', text: 'Paste or type your JSON into the input box.' },
      { title: 'Pick an action', text: 'Choose Format, Minify, Sort keys or Repair.' },
      { title: 'Copy the result', text: 'Read the stats, then copy the output.' },
    ],
    faqs: [
      { question: 'What does Repair do?', answer: 'It removes comments and trailing commas, quotes bare keys and turns single quotes into double quotes. Text inside strings is left alone.' },
      { question: 'Why does validation show a line and column?', answer: 'The tool reads the position from the parser error and converts it to a line and column so you can find the problem fast.' },
      { question: 'Are big files supported?', answer: 'Yes, up to the memory of your browser tab. A few megabytes work fine.' },
      privacyFaq('The JSON formatter'),
    ],
    related: ['diff', 'base64', 'jwt', 'sql'],
  },
  {
    id: 'regex', name: 'Regex tester', tagline: 'Test JavaScript regular expressions with live match highlighting.',
    description: 'Free online regex tester. See matches, capture groups and named groups update as you type.',
    steps: [
      { title: 'Enter a pattern', text: 'Type the pattern without slashes, and set flags such as g, i or m.' },
      { title: 'Add test text', text: 'Paste the text you want to search.' },
      { title: 'Read the matches', text: 'Matches are highlighted and listed with their groups.' },
    ],
    faqs: [
      { question: 'Which regex flavor is used?', answer: 'The JavaScript engine of your browser (ECMAScript). Lookbehind and named groups work in current browsers.' },
      { question: 'What do the flags mean?', answer: 'g finds all matches, i ignores case, m makes ^ and $ match per line, s lets a dot match newlines, u turns on Unicode, y is sticky, d adds indices.' },
      { question: 'Can I test a replacement?', answer: 'Yes. Enter a replacement string. Use $1 for a group or $<name> for a named group.' },
      privacyFaq('The regex tester'),
    ],
    related: ['diff', 'url-encode', 'json', 'cron'],
  },
  {
    id: 'jwt', name: 'JWT decoder', tagline: 'Decode a JSON Web Token and check its HMAC signature.',
    description: 'Free JWT decoder. Read the header, payload and expiry of a token, and verify HS256, HS384 and HS512 signatures.',
    steps: [
      { title: 'Paste the token', text: 'Paste the full JWT. A leading "Bearer " is fine.' },
      { title: 'Read the parts', text: 'The header, payload and time claims show up at once.' },
      { title: 'Verify (optional)', text: 'For HS256, HS384 or HS512, enter the secret to check the signature.' },
    ],
    faqs: [
      { question: 'Does decoding prove the token is valid?', answer: 'No. Anyone can read a JWT. Only a signature check with the right key proves it was not changed.' },
      { question: 'Which algorithms can I verify?', answer: 'HS256, HS384 and HS512. Public key algorithms such as RS256 are decoded but not verified here.' },
      { question: 'Is it safe to paste a real token?', answer: 'The token stays in this tab and is never sent anywhere. Still, treat production tokens with care and avoid sharing screenshots.' },
      privacyFaq('The JWT decoder'),
    ],
    related: ['base64', 'json', 'timestamp', 'uuid'],
  },
  {
    id: 'base64', name: 'Base64 encode and decode', tagline: 'Convert text and files to and from Base64 or Base64URL.',
    description: 'Free Base64 encoder and decoder for text and files, with URL-safe output and data URLs.',
    steps: [
      { title: 'Choose a mode', text: 'Pick Encode or Decode.' },
      { title: 'Enter text or pick a file', text: 'Type text, or choose a file to get its Base64 and data URL.' },
      { title: 'Copy the output', text: 'Use URL-safe and padding options when you need them.' },
    ],
    faqs: [
      { question: 'What is URL-safe Base64?', answer: 'It uses - and _ instead of + and /, so the text can sit inside a URL or a JWT.' },
      { question: 'Does it handle Unicode?', answer: 'Yes. Text is converted to UTF-8 bytes first, so emoji and Indian scripts work.' },
      { question: 'Is Base64 encryption?', answer: 'No. It is only an encoding. Anyone can decode it.' },
      privacyFaq('The Base64 tool'),
    ],
    related: ['url-encode', 'jwt', 'json', 'uuid'],
  },
  {
    id: 'url-encode', name: 'URL encode and decode', tagline: 'Percent-encode text and split query strings into parameters.',
    description: 'Free URL encoder and decoder. Encode components, decode percent escapes and inspect query parameters.',
    steps: [
      { title: 'Choose encode or decode', text: 'Pick the direction and the scope: component or full URL.' },
      { title: 'Paste your text', text: 'The result updates as you type.' },
      { title: 'Inspect parameters', text: 'The query table lists each key and decoded value.' },
    ],
    faqs: [
      { question: 'Component or full URL?', answer: 'Component encodes everything unsafe, including / ? & and =. Full URL keeps those so a whole address stays usable.' },
      { question: 'What about plus signs?', answer: 'In form data a plus means a space. Turn on the plus option when decoding such data.' },
      { question: 'Why do I get an invalid escape error?', answer: 'A % must be followed by two hex digits, and the bytes must form valid UTF-8.' },
      privacyFaq('The URL tool'),
    ],
    related: ['base64', 'regex', 'json', 'jwt'],
  },
  {
    id: 'cron', name: 'Cron expression builder', tagline: 'Explain a cron schedule in plain English and see the next run times.',
    description: 'Free cron expression builder and explainer. Plain-English description and the next run times.',
    steps: [
      { title: 'Enter or build', text: 'Type a 5-field expression, use a preset, or fill each field.' },
      { title: 'Read the meaning', text: 'A plain-English sentence explains the schedule.' },
      { title: 'Check next runs', text: 'The next five run times show in your local time zone.' },
    ],
    faqs: [
      { question: 'Which fields does cron use?', answer: 'Minute, hour, day of month, month and day of week, in that order.' },
      { question: 'What if both day fields are set?', answer: 'Standard cron runs when either the day of month or the day of week matches.' },
      { question: 'Are aliases supported?', answer: 'Yes: @hourly, @daily, @weekly, @monthly and @yearly.' },
      privacyFaq('The cron builder'),
    ],
    related: ['timestamp', 'regex', 'uuid', 'diff'],
  },
  {
    id: 'sql', name: 'SQL formatter', tagline: 'Pretty-print and minify SQL for many dialects.',
    description: 'Free SQL formatter and minifier for PostgreSQL, MySQL, SQLite, SQL Server, Oracle and BigQuery.',
    steps: [
      { title: 'Paste your SQL', text: 'Paste one or more statements.' },
      { title: 'Pick a dialect', text: 'Choose the database so keywords and quoting are read correctly.' },
      { title: 'Format or minify', text: 'Copy the neat or compact result.' },
    ],
    faqs: [
      { question: 'Does it run my query?', answer: 'No. It only changes the layout of the text. Nothing connects to a database.' },
      { question: 'Can it change keyword case?', answer: 'Yes. Keywords become upper case unless you turn that option off.' },
      { question: 'Does minify remove comments?', answer: 'Yes. Comments and extra spaces are removed.' },
      privacyFaq('The SQL formatter'),
    ],
    related: ['json', 'diff', 'regex', 'cron'],
  },
  {
    id: 'subnet', name: 'Subnet calculator', tagline: 'Work out network, broadcast, host range and mask for an IPv4 block.',
    description: 'Free IPv4 subnet calculator. CIDR, netmask, wildcard, host range, class and subnet splitting.',
    steps: [
      { title: 'Enter a block', text: 'Use 192.168.1.10/24 or an address with a netmask.' },
      { title: 'Read the details', text: 'See network, broadcast, first and last host and counts.' },
      { title: 'Split (optional)', text: 'Break the block into smaller subnets.' },
    ],
    faqs: [
      { question: 'How many hosts can a /24 hold?', answer: '254 usable hosts. The network and broadcast addresses are not usable.' },
      { question: 'What about /31 and /32?', answer: 'A /31 has two usable addresses (RFC 3021). A /32 is a single host.' },
      { question: 'Does it support IPv6?', answer: 'Not yet. This tool covers IPv4 only.' },
      privacyFaq('The subnet calculator'),
    ],
    related: ['base64', 'regex', 'uuid', 'timestamp'],
  },
  {
    id: 'diff', name: 'Code diff', tagline: 'Compare two texts line by line and copy a unified diff.',
    description: 'Free text and code diff checker. Side-by-side line comparison with a unified diff export.',
    steps: [
      { title: 'Paste both versions', text: 'Put the original on the left and the changed text on the right.' },
      { title: 'Set options', text: 'Ignore whitespace or case if you want a looser match.' },
      { title: 'Review', text: 'Added lines are green, removed lines are red. Copy the unified diff.' },
    ],
    faqs: [
      { question: 'What algorithm is used?', answer: 'The longest common subsequence of lines, the same idea as the classic diff tool.' },
      { question: 'Can I get a patch?', answer: 'Yes. Copy the unified diff output.' },
      { question: 'How large can the texts be?', answer: 'Thousands of lines work well. Very large files may be slow because the method needs memory for every line pair.' },
      privacyFaq('The diff tool'),
    ],
    related: ['json', 'sql', 'regex', 'base64'],
  },
  {
    id: 'diagram', name: 'Diagram maker (Mermaid)', tagline: 'Write Mermaid text and get a diagram you can download as SVG or PNG.',
    description: 'Free Mermaid diagram editor. Flowcharts, sequence, ER, Gantt and class diagrams with SVG and PNG export.',
    steps: [
      { title: 'Pick a template', text: 'Start from a template or write your own Mermaid code.' },
      { title: 'Watch it render', text: 'The diagram updates after you stop typing. Errors show the parser message.' },
      { title: 'Download', text: 'Save the result as SVG or PNG.' },
    ],
    faqs: [
      { question: 'What is Mermaid?', answer: 'A text language for diagrams. You describe boxes and arrows in words, and it draws them.' },
      { question: 'Which diagram types work?', answer: 'Flowchart, sequence, ER, Gantt, class and more that Mermaid 11 supports.' },
      { question: 'Why does the first render take a moment?', answer: 'The Mermaid library is large, so it loads only when you first need it.' },
      privacyFaq('The diagram maker'),
    ],
    related: ['json', 'diff', 'sql', 'cron'],
  },
  {
    id: 'timestamp', name: 'Timestamp converter', tagline: 'Convert Unix time and dates in seconds, milliseconds and ISO.',
    description: 'Free Unix timestamp converter. Seconds, milliseconds, microseconds, ISO 8601, UTC and local time.',
    steps: [
      { title: 'Enter a value', text: 'Type a Unix timestamp or any date string. Use Now for the current time.' },
      { title: 'Unit is guessed', text: 'Seconds, milliseconds, microseconds and nanoseconds are detected from size.' },
      { title: 'Copy a format', text: 'Copy seconds, milliseconds, ISO, UTC or local text.' },
    ],
    faqs: [
      { question: 'What is a Unix timestamp?', answer: 'The number of seconds since 1 January 1970 UTC.' },
      { question: 'How is the unit guessed?', answer: 'By size. Around 10 digits is seconds, 13 is milliseconds, 16 is microseconds and 19 is nanoseconds.' },
      { question: 'Which time zone is local?', answer: 'The time zone set on your device.' },
      privacyFaq('The timestamp converter'),
    ],
    related: ['cron', 'jwt', 'uuid', 'json'],
  },
  {
    id: 'uuid', name: 'UUID generator', tagline: 'Generate v4 and v7 UUIDs in bulk and inspect any UUID.',
    description: 'Free UUID generator for version 4 and version 7, with bulk output and a UUID inspector.',
    steps: [
      { title: 'Pick a version', text: 'v4 is random. v7 starts with the time, so it sorts by creation.' },
      { title: 'Set a count', text: 'Generate from 1 to 1000 at once.' },
      { title: 'Copy', text: 'Copy one or all. Paste any UUID below to inspect it.' },
    ],
    faqs: [
      { question: 'Are these UUIDs random enough?', answer: 'Yes. They use the secure random source of your browser.' },
      { question: 'v4 or v7?', answer: 'Use v7 for database keys, since sorted ids are faster to index. Use v4 when you want no time hint.' },
      { question: 'Can two UUIDs collide?', answer: 'It is possible in theory but the chance is far too small to matter in practice.' },
      privacyFaq('The UUID generator'),
    ],
    related: ['timestamp', 'base64', 'jwt', 'json'],
  },
]

export const getTool = (id: string): DevTool => {
  const t = TOOLS.find((x) => x.id === id)
  if (!t) throw new Error(`Unknown tool ${id}`)
  return t
}
