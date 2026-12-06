'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calculator,
  Code2,
  FileText,
  Globe,
  Image as ImageIcon,
  Lock,
  Music,
  Network,
  RefreshCw,
  Type,
  Upload,
} from 'lucide-react';
import { SuiteShell } from '@/components/SuiteShell';
import { playGameSound } from '@/lib/gamingSound';
import { getToolsForSuite, type ToolDefinition } from '@/lib/tools/catalog';
import {
  analyzePasswordStrength,
  calculateIpv4Subnet,
  computeLineDiff,
  convertCases,
  convertColorFormats,
  convertIntegerBase,
  decodeJwtToken,
  evaluateMathExpression,
  formatPhoneDetails,
  formatSqlQuery,
  fromRomanNumeral,
  generatePassphraseWords,
  generateRandomToken,
  generateUlid,
  generateUuidBatch,
  hmacShaHex,
  jsonToCsv,
  jsonToYaml,
  markdownToHtml,
  prettifyXml,
  shaDigestHex,
  toNatoAlphabet,
  toRomanNumeral,
  validateIban,
  yamlToJson,
} from '@/lib/tools/coreEngines';
import { CopyButton } from './CopyButton';
import {
  AudioTrimmerWidget,
  CanvasImageWidget,
  ChronometerWidget,
  KeycodeInspectorWidget,
  PdfStudioWidget,
  QrStudioWidget,
  SvgPlaceholderWidget,
} from './MediaPdfWidgets';
import { RustDeskWebServerWidget } from './RustDeskWebServerWidget';

interface ToolWorkbenchProps {
  suite: 'it-tools' | 'x-tools';
  toolId: string;
}

function getInitialTextA(kind: ToolDefinition['kind']): string {
  if (kind === 'json-formatter' || kind === 'json-yaml' || kind === 'json-csv') {
    return '[\n  {"developer": "Zahid Hussain", "contact": "03299931199", "stack": "Next.js 15"}\n]';
  }
  if (kind === 'yaml-json') {
    return 'developer: Zahid Hussain\ncontact: "03299931199"\nstudio: Web Tools\nport: 3000';
  }
  if (kind === 'xml-formatter' || kind === 'xml-diff') {
    return '<studio><developer>Zahid Hussain</developer><contact>03299931199</contact></studio>';
  }
  if (kind === 'markdown-html') {
    return '# Zahid Hussain Web Tools\n\n- Built with **Next.js 15** & TypeScript\n- Contact: `03299931199`';
  }
  if (kind === 'sql-prettify') {
    return "SELECT id, customer_name, total_with_tax FROM pos_orders WHERE order_status = 'Ready' ORDER BY created_at DESC LIMIT 20;";
  }
  if (kind === 'url-parser' || kind === 'url-encoder') {
    return 'https://zahidhussain.dev/pos/restaurant?branch=Chishtian&currency=PKR&contact=923299931199';
  }
  if (kind === 'jwt-parser') {
    return 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJaYWhpZCBIdXNzYWluIiwicm9sZSI6IkRldmVsb3BlciIsImNvbnRhY3QiOiIwMzI5OTkzMTE5OSJ9.signature';
  }
  if (kind === 'docker-compose') {
    return 'docker run -d --name zahid-studio -p 3000:3000 -e NODE_ENV=production node:22-alpine';
  }
  if (kind === 'date-converter') {
    return '2026-12-04T12:00:00.000Z';
  }
  return 'Zahid Hussain Web Tools Studio // 2026';
}

function getInitialTextB(kind: ToolDefinition['kind']): string {
  if (kind === 'xml-diff') {
    return '<studio><developer>Zahid Hussain</developer><contact>03299931199</contact><status>Active</status></studio>';
  }
  return 'Zahid Hussain Developer Tools // 2026';
}

const HTTP_CODES: [number, string, string][] = [
  [200, 'OK', 'Standard response for successful HTTP requests.'],
  [201, 'Created', 'Request succeeded and new resource was provisioned.'],
  [204, 'No Content', 'Processed successfully with empty response body.'],
  [301, 'Moved Permanently', 'Resource permanently relocated to new URL.'],
  [400, 'Bad Request', 'Malformed syntax or invalid validation payload.'],
  [401, 'Unauthorized', 'Authentication credentials are missing or invalid.'],
  [403, 'Forbidden', 'Authenticated caller lacks required permission.'],
  [404, 'Not Found', 'Requested endpoint or entity does not exist.'],
  [429, 'Too Many Requests', 'Rate limit threshold exceeded.'],
  [500, 'Internal Server Error', 'Unexpected exception on server execution path.'],
  [502, 'Bad Gateway', 'Upstream service returned an invalid response.'],
  [503, 'Service Unavailable', 'Server temporarily overloaded or under maintenance.'],
];

const GIT_CHEAT_LIST = [
  ['git switch -c feat/tools', 'Create and switch to a new feature branch'],
  ['git add -p', 'Interactively stage hunks before committing'],
  ['git commit --amend --no-edit', 'Add staged edits to the previous commit'],
  ['git rebase -i HEAD~3', 'Squash or reorder the last 3 local commits'],
  ['git stash push -m "wip"', 'Temporarily save dirty working tree changes'],
  ['git reset --soft HEAD~1', 'Undo last commit while keeping changes staged'],
  ['git log --oneline --graph -n 15', 'Compact visual commit history graph'],
];

function categoryIcon(category: ToolDefinition['category']) {
  switch (category) {
    case 'Crypto':
      return <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'Converter':
      return <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'Web':
      return <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'Images & SVG':
      return <ImageIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'PDF Studio':
      return <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'Audio & Video':
      return <Music className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'Development':
      return <Code2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'Network':
      return <Network className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'Math & Time':
      return <Calculator className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'Text & Data':
    default:
      return <Type className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
}

const INPUT_CLASS =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 transition-colors';

const TEXTAREA_CLASS =
  'w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 transition-colors';

const OUTPUT_PRE_CLASS =
  'rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs sm:text-sm text-slate-800 whitespace-pre-wrap break-all max-h-80 overflow-y-auto studio-scroll';

const LABEL_CLASS =
  'block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5';

const STAT_CARD_CLASS = 'rounded-xl border border-slate-200 bg-slate-50/90 p-3.5';

const PRIMARY_BTN_CLASS =
  'rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-indigo-600 transition-colors';

export function ToolWorkbench({ suite, toolId }: ToolWorkbenchProps) {
  const tools = useMemo(() => getToolsForSuite(suite), [suite]);
  const activeTool = useMemo(
    () => tools.find((t) => t.id === toolId) ?? tools[0],
    [tools, toolId],
  );

  // Common interactive states for tool panels
  const [textA, setTextA] = useState(() => getInitialTextA(activeTool.kind));
  const [textB, setTextB] = useState(() => getInitialTextB(activeTool.kind));
  const [secretInput, setSecretInput] = useState('studio-secret-key');
  const [tokenLen, setTokenLen] = useState(32);
  const [tokenFlags, setTokenFlags] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: false,
  });
  const [generatedList, setGeneratedList] = useState<string>('');
  const [hashOutputs, setHashOutputs] = useState<Record<string, string>>({});

  // Specialized numeric / converter state
  const [baseFrom, setBaseFrom] = useState(10);
  const [baseTo, setBaseTo] = useState(16);
  const [baseVal, setBaseVal] = useState('255');
  const [romanNum, setRomanNum] = useState(2026);
  const [hexColor, setHexColor] = useState('#4F46E5');
  const [cidrVal, setCidrVal] = useState('192.168.10.45/24');
  const [mathExpr, setMathExpr] = useState('(12 * 8) + sqrt(144)');
  const [pctA, setPctA] = useState(25);
  const [pctB, setPctB] = useState(140000);
  const [tempC, setTempC] = useState(25);
  const [chmodBits, setChmodBits] = useState([7, 5, 5]);
  const [regexPattern, setRegexPattern] = useState('(\\+92|0)3\\d{9}');
  const [regexFlags, setRegexFlags] = useState('g');
  const [regexTarget, setRegexTarget] = useState('Contact: +923299931199 or 03299931199');
  const [ibanVal, setIbanVal] = useState('PK36SCBL0000001123456702');
  const [phoneVal, setPhoneVal] = useState('03299931199');
  const [jsonMode, setJsonMode] = useState<'pretty' | 'minify'>('pretty');
  const [base64Dir, setBase64Dir] = useState<'encode' | 'decode'>('encode');
  const [base64FileDataUri, setBase64FileDataUri] = useState('');
  const [base64FileMeta, setBase64FileMeta] = useState<{
    name: string;
    sizeKb: number;
    type: string;
  } | null>(null);
  const base64FileInputRef = useRef<HTMLInputElement | null>(null);
  const [romanText, setRomanText] = useState('MMXXVI');
  const [httpFilter, setHttpFilter] = useState('');
  const [rollSeed, setRollSeed] = useState(0);
  const [totpSecret, setTotpSecret] = useState('ZAHIDSTUDIO2026');
  const [totpCode, setTotpCode] = useState('482910');
  const [totpRemaining, setTotpRemaining] = useState(30);
  const [loremParas, setLoremParas] = useState(2);
  const [baseTimestamp] = useState<number>(1796385600000);

  // Sync async digests / TOTP when active tool uses Web Crypto
  useEffect(() => {
    let mounted = true;
    if (activeTool.kind === 'hash-text') {
      Promise.all([
        shaDigestHex(textA, 'SHA-1'),
        shaDigestHex(textA, 'SHA-256'),
        shaDigestHex(textA, 'SHA-384'),
        shaDigestHex(textA, 'SHA-512'),
      ])
        .then(([s1, s256, s384, s512]) => {
          if (mounted) {
            setHashOutputs({
              'SHA-1': s1,
              'SHA-256': s256,
              'SHA-384': s384,
              'SHA-512': s512,
            });
          }
        })
        .catch(() => {});
    } else if (activeTool.kind === 'hmac-generator') {
      Promise.all([
        hmacShaHex(textA, secretInput, 'SHA-256'),
        hmacShaHex(textA, secretInput, 'SHA-512'),
      ])
        .then(([h256, h512]) => {
          if (mounted) setHashOutputs({ 'HMAC-SHA256': h256, 'HMAC-SHA512': h512 });
        })
        .catch(() => {});
    } else if (activeTool.kind === 'totp-generator') {
      const computeTotp = async () => {
        const epochStep = Math.floor(Date.now() / 30000);
        const rem = 30 - (Math.floor(Date.now() / 1000) % 30);
        const digest = await hmacShaHex(String(epochStep), totpSecret, 'SHA-256');
        const num = (parseInt(digest.slice(0, 8), 16) % 1000000)
          .toString()
          .padStart(6, '0');
        if (mounted) {
          setTotpCode(num);
          setTotpRemaining(rem);
        }
      };
      computeTotp();
      const iv = window.setInterval(computeTotp, 1000);
      return () => {
        mounted = false;
        window.clearInterval(iv);
      };
    } else if (activeTool.kind === 'token-generator') {
      const t = window.setTimeout(() => {
        if (mounted) {
          setGeneratedList(generateRandomToken({ length: tokenLen, ...tokenFlags }));
        }
      }, 0);
      return () => {
        mounted = false;
        window.clearTimeout(t);
      };
    } else if (activeTool.kind === 'uuid-generator') {
      const t = window.setTimeout(() => {
        if (mounted) setGeneratedList(generateUuidBatch(6).join('\n'));
      }, 0);
      return () => {
        mounted = false;
        window.clearTimeout(t);
      };
    } else if (activeTool.kind === 'ulid-generator') {
      const t = window.setTimeout(() => {
        if (mounted) setGeneratedList(generateUlid(6).join('\n'));
      }, 0);
      return () => {
        mounted = false;
        window.clearTimeout(t);
      };
    } else if (activeTool.kind === 'bip39-generator') {
      const t = window.setTimeout(() => {
        if (mounted) setGeneratedList(generatePassphraseWords(12));
      }, 0);
      return () => {
        mounted = false;
        window.clearTimeout(t);
      };
    }
    return () => {
      mounted = false;
    };
  }, [activeTool.kind, textA, secretInput, totpSecret, tokenLen, tokenFlags]);

  const renderToolWorkspace = () => {
    switch (activeTool.kind) {
      case 'qr-code':
        return <QrStudioWidget mode="qr" />;
      case 'wifi-qr':
        return <QrStudioWidget mode="wifi" />;
      case 'svg-placeholder':
        return <SvgPlaceholderWidget />;
      case 'pdf-merge':
      case 'pdf-split':
      case 'image-to-pdf':
      case 'pdf-inspector':
        return <PdfStudioWidget mode={activeTool.kind} />;
      case 'image-cropper':
        return <CanvasImageWidget mode="cropper" />;
      case 'id-photo':
        return <CanvasImageWidget mode="id-photo" />;
      case 'audio-trimmer':
        return <AudioTrimmerWidget />;
      case 'chronometer':
        return <ChronometerWidget />;
      case 'keycode-info':
        return <KeycodeInspectorWidget />;
      case 'web-server':
        return <RustDeskWebServerWidget />;

      case 'token-generator':
        return (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className={LABEL_CLASS}>Length ({tokenLen} chars)</label>
                <input
                  type="range"
                  min={8}
                  max={128}
                  value={tokenLen}
                  onChange={(e) => setTokenLen(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                {(['uppercase', 'lowercase', 'numbers', 'symbols'] as const).map(
                  (key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        playGameSound('click');
                        setTokenFlags((f) => ({ ...f, [key]: !f[key] }));
                      }}
                      className={`rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold uppercase transition-colors ${
                        tokenFlags[key]
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {key}
                    </button>
                  ),
                )}
              </div>
            </div>
            <pre className={OUTPUT_PRE_CLASS}>{generatedList}</pre>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  playGameSound('sector');
                  setGeneratedList(
                    generateRandomToken({ length: tokenLen, ...tokenFlags }),
                  );
                }}
                className={PRIMARY_BTN_CLASS}
              >
                Regenerate Token
              </button>
              <CopyButton text={generatedList} />
            </div>
          </div>
        );

      case 'uuid-generator':
      case 'ulid-generator':
      case 'bip39-generator':
        return (
          <div className="space-y-4">
            <pre className={OUTPUT_PRE_CLASS}>{generatedList}</pre>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  playGameSound('sector');
                  setGeneratedList(
                    activeTool.kind === 'uuid-generator'
                      ? generateUuidBatch(6).join('\n')
                      : activeTool.kind === 'ulid-generator'
                        ? generateUlid(6).join('\n')
                        : generatePassphraseWords(12),
                  );
                }}
                className={PRIMARY_BTN_CLASS}
              >
                Generate Fresh Batch
              </button>
              <CopyButton text={generatedList} />
            </div>
          </div>
        );

      case 'hash-text':
      case 'hmac-generator':
        return (
          <div className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>Input Payload</label>
              <textarea
                rows={3}
                value={textA}
                onChange={(e) => setTextA(e.target.value)}
                className={TEXTAREA_CLASS}
              />
            </div>
            {activeTool.kind === 'hmac-generator' && (
              <div>
                <label className={LABEL_CLASS}>Secret Key</label>
                <input
                  type="text"
                  value={secretInput}
                  onChange={(e) => setSecretInput(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            )}
            <div className="space-y-2.5">
              {Object.entries(hashOutputs).map(([algo, digest]) => (
                <div
                  key={algo}
                  className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-700">
                      {algo}
                    </span>
                    <CopyButton text={digest} />
                  </div>
                  <p className="font-mono text-xs text-slate-800 break-all">{digest}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'password-strength': {
        const res = analyzePasswordStrength(textA);
        return (
          <div className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>Password to Audit</label>
              <input
                type="text"
                value={textA}
                onChange={(e) => setTextA(e.target.value)}
                placeholder="Enter password to audit..."
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5">
                <p className="font-mono text-[10px] font-semibold uppercase text-slate-500">
                  Strength
                </p>
                <p className="mt-1 text-base font-bold text-indigo-700">{res.label}</p>
              </div>
              <div className={STAT_CARD_CLASS}>
                <p className="font-mono text-[10px] font-semibold uppercase text-slate-500">
                  Entropy
                </p>
                <p className="mt-1 font-mono text-base font-bold text-slate-900">
                  {res.entropyBits} bits
                </p>
              </div>
              <div className={STAT_CARD_CLASS}>
                <p className="font-mono text-[10px] font-semibold uppercase text-slate-500">
                  Pool Size
                </p>
                <p className="mt-1 font-mono text-base font-bold text-slate-900">
                  {res.charsetSize}
                </p>
              </div>
            </div>
            {res.tips.length > 0 && (
              <ul className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 space-y-1 font-mono text-xs text-amber-900">
                {res.tips.map((t) => (
                  <li key={t}>• {t}</li>
                ))}
              </ul>
            )}
          </div>
        );
      }

      case 'totp-generator':
        return (
          <div className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>Shared Secret Key</label>
              <input
                type="text"
                value={totpSecret}
                onChange={(e) => setTotpSecret(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-6 text-center space-y-2.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Current 6-Digit Verification Token (Refreshes in {totpRemaining}s)
              </p>
              <p className="font-mono text-4xl font-bold tracking-[0.25em] text-indigo-700 tabular-nums">
                {totpCode}
              </p>
              <div className="pt-2">
                <CopyButton text={totpCode} />
              </div>
            </div>
          </div>
        );

      case 'base-converter': {
        let out = '';
        let err = '';
        try {
          out = convertIntegerBase(baseVal, baseFrom, baseTo);
        } catch (e) {
          err = e instanceof Error ? e.message : 'Conversion error';
        }
        return (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className={LABEL_CLASS}>Input Value</label>
                <input
                  type="text"
                  value={baseVal}
                  onChange={(e) => setBaseVal(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>From Base</label>
                <select
                  value={baseFrom}
                  onChange={(e) => setBaseFrom(Number(e.target.value))}
                  className={INPUT_CLASS}
                >
                  {[2, 8, 10, 16, 36].map((b) => (
                    <option key={b} value={b}>
                      Base {b}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>To Base</label>
                <select
                  value={baseTo}
                  onChange={(e) => setBaseTo(Number(e.target.value))}
                  className={INPUT_CLASS}
                >
                  {[2, 8, 10, 16, 36].map((b) => (
                    <option key={b} value={b}>
                      Base {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {err ? (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 font-mono text-xs text-rose-700">
                {err}
              </p>
            ) : (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 flex items-center justify-between gap-2">
                <span className="font-mono text-xl font-bold text-indigo-700 break-all">
                  {out}
                </span>
                <CopyButton text={out} />
              </div>
            )}
          </div>
        );
      }

      case 'roman-converter': {
        let romanOut = '';
        let parsedFromRoman = 0;
        let romanErr = '';
        try {
          romanOut = toRomanNumeral(romanNum);
        } catch (e) {
          romanOut = e instanceof Error ? e.message : 'Out of range';
        }
        try {
          parsedFromRoman = fromRomanNumeral(romanText.trim().toUpperCase());
        } catch (e) {
          romanErr = e instanceof Error ? e.message : 'Invalid Roman numeral';
        }
        return (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className={LABEL_CLASS}>Arabic Integer (1 – 3999)</label>
                <input
                  type="number"
                  min={1}
                  max={3999}
                  value={romanNum}
                  onChange={(e) => setRomanNum(Number(e.target.value))}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Roman Numeral Output
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-indigo-700">{romanOut}</p>
                </div>
                <CopyButton text={romanOut} />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 items-center border-t border-slate-100 pt-4">
              <div>
                <label className={LABEL_CLASS}>Roman Numeral to Integer (e.g. MMXXVI)</label>
                <input
                  type="text"
                  value={romanText}
                  onChange={(e) => setRomanText(e.target.value.toUpperCase())}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Arabic Integer Output
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-slate-900">
                    {romanErr || parsedFromRoman}
                  </p>
                </div>
                {!romanErr && <CopyButton text={String(parsedFromRoman)} />}
              </div>
            </div>
          </div>
        );
      }

      case 'color-converter': {
        let colors = { hex: '#4F46E5', rgb: 'rgb(79, 70, 229)', hsl: 'hsl(243, 75%, 59%)' };
        let err = '';
        try {
          colors = convertColorFormats(hexColor);
        } catch (e) {
          err = e instanceof Error ? e.message : 'Invalid hex';
        }
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <input
                type="color"
                value={colors.hex}
                onChange={(e) => setHexColor(e.target.value)}
                className="h-12 w-20 cursor-pointer rounded-xl border border-slate-200 bg-white p-1"
              />
              <input
                type="text"
                value={hexColor}
                onChange={(e) => setHexColor(e.target.value)}
                className={`flex-1 ${INPUT_CLASS}`}
              />
            </div>
            {err ? (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 font-mono text-xs text-rose-700">
                {err}
              </p>
            ) : (
              <div className="grid sm:grid-cols-3 gap-3">
                {Object.entries(colors).map(([k, v]) => (
                  <div key={k} className={`${STAT_CARD_CLASS} space-y-2`}>
                    <span className="font-mono text-[10px] font-semibold uppercase text-slate-500">
                      {k}
                    </span>
                    <p className="font-mono text-xs font-semibold text-slate-900">{v}</p>
                    <CopyButton text={v} />
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }

      case 'case-converter': {
        const cases = convertCases(textA);
        return (
          <div className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>Input Text</label>
              <input
                type="text"
                value={textA}
                onChange={(e) => setTextA(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {Object.entries(cases).map(([label, val]) => (
                <div
                  key={label}
                  className="rounded-xl border border-slate-200 bg-slate-50/90 px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-semibold uppercase text-slate-500">
                      {label}
                    </p>
                    <p className="font-mono text-xs font-medium text-slate-900 truncate">
                      {val}
                    </p>
                  </div>
                  <CopyButton text={val} />
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'ipv4-subnet': {
        let subnetOut: ReturnType<typeof calculateIpv4Subnet> | null = null;
        let err = '';
        try {
          subnetOut = calculateIpv4Subnet(cidrVal);
        } catch (e) {
          err = e instanceof Error ? e.message : 'Invalid CIDR';
        }
        return (
          <div className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>IPv4 / CIDR Block</label>
              <input
                type="text"
                value={cidrVal}
                onChange={(e) => setCidrVal(e.target.value)}
                placeholder="192.168.10.45/24"
                className={INPUT_CLASS}
              />
            </div>
            {err && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 font-mono text-xs text-rose-700">
                {err}
              </p>
            )}
            {subnetOut && (
              <div className="grid sm:grid-cols-2 gap-3 font-mono text-xs">
                {Object.entries(subnetOut).map(([k, v]) => (
                  <div key={k} className={STAT_CARD_CLASS}>
                    <span className="text-[10px] font-semibold uppercase text-slate-500">
                      {k}
                    </span>
                    <p className="mt-1 text-sm font-bold text-indigo-700">{String(v)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }

      case 'math-evaluator': {
        let mathRes = '';
        let err = '';
        try {
          mathRes = String(evaluateMathExpression(mathExpr));
        } catch (e) {
          err = e instanceof Error ? e.message : 'Invalid math expression';
        }
        return (
          <div className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>Math Expression</label>
              <input
                type="text"
                value={mathExpr}
                onChange={(e) => setMathExpr(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            {err ? (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 font-mono text-xs text-rose-700">
                {err}
              </p>
            ) : (
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 flex items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase text-slate-500">
                    Result
                  </span>
                  <p className="font-mono text-2xl font-bold text-indigo-700 tabular-nums">
                    {mathRes}
                  </p>
                </div>
                <CopyButton text={mathRes} />
              </div>
            )}
          </div>
        );
      }

      case 'percentage-calc': {
        const xPercentOfY = (pctA / 100) * pctB;
        const share = pctB !== 0 ? (pctA / pctB) * 100 : 0;
        return (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>Value A (%)</label>
                <input
                  type="number"
                  value={pctA}
                  onChange={(e) => setPctA(Number(e.target.value))}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Value B (Total)</label>
                <input
                  type="number"
                  value={pctB}
                  onChange={(e) => setPctB(Number(e.target.value))}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
                <p className="font-mono text-[10px] font-semibold uppercase text-slate-500">
                  {pctA}% of {pctB.toLocaleString()}
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-indigo-700 tabular-nums">
                  {xPercentOfY.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="font-mono text-[10px] font-semibold uppercase text-slate-500">
                  {pctA} as % of {pctB.toLocaleString()}
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {share.toFixed(4)}%
                </p>
              </div>
            </div>
          </div>
        );
      }

      case 'temperature-conv': {
        const f = (tempC * 9) / 5 + 32;
        const k = tempC + 273.15;
        const r = ((tempC + 273.15) * 9) / 5;
        return (
          <div className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>Celsius (°C)</label>
              <input
                type="number"
                value={tempC}
                onChange={(e) => setTempC(Number(e.target.value))}
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-3 gap-3 font-mono text-xs">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5">
                <span className="text-slate-500">Fahrenheit</span>
                <p className="mt-1 text-base font-bold text-indigo-700">{f.toFixed(2)} °F</p>
              </div>
              <div className={STAT_CARD_CLASS}>
                <span className="text-slate-500">Kelvin</span>
                <p className="mt-1 text-base font-bold text-slate-900">{k.toFixed(2)} K</p>
              </div>
              <div className={STAT_CARD_CLASS}>
                <span className="text-slate-500">Rankine</span>
                <p className="mt-1 text-base font-bold text-slate-900">{r.toFixed(2)} °R</p>
              </div>
            </div>
          </div>
        );
      }

      case 'chmod-calculator': {
        const sym = chmodBits
          .map((n) => `${n & 4 ? 'r' : '-'}${n & 2 ? 'w' : '-'}${n & 1 ? 'x' : '-'}`)
          .join('');
        const octal = chmodBits.join('');
        const toggleBit = (idx: number, bit: number) => {
          playGameSound('click');
          setChmodBits((prev) => prev.map((v, i) => (i === idx ? v ^ bit : v)));
        };
        return (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-3">
              {['Owner', 'Group', 'Public'].map((role, idx) => (
                <div key={role} className={`${STAT_CARD_CLASS} space-y-2`}>
                  <p className="font-mono text-xs font-bold uppercase text-indigo-700">
                    {role}
                  </p>
                  {[
                    { label: 'Read (4)', bit: 4 },
                    { label: 'Write (2)', bit: 2 },
                    { label: 'Execute (1)', bit: 1 },
                  ].map((b) => (
                    <label
                      key={b.label}
                      className="flex items-center gap-2 font-mono text-xs text-slate-700 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(chmodBits[idx] & b.bit)}
                        onChange={() => toggleBit(idx, b.bit)}
                        className="accent-indigo-600"
                      />
                      <span>{b.label}</span>
                    </label>
                  ))}
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-lg font-bold text-indigo-700">
                chmod {octal} &nbsp;|&nbsp; -{sym}
              </span>
              <CopyButton text={`chmod ${octal}`} />
            </div>
          </div>
        );
      }

      case 'regex-tester': {
        let matches: string[] = [];
        let err = '';
        try {
          const re = new RegExp(
            regexPattern,
            regexFlags.includes('g') ? regexFlags : `${regexFlags}g`,
          );
          matches = Array.from(regexTarget.matchAll(re)).map((m) => m[0]);
        } catch (e) {
          err = e instanceof Error ? e.message : 'Invalid regex';
        }
        return (
          <div className="space-y-3">
            <div className="grid sm:grid-cols-4 gap-2">
              <input
                type="text"
                value={regexPattern}
                onChange={(e) => setRegexPattern(e.target.value)}
                className={`sm:col-span-3 ${INPUT_CLASS}`}
                placeholder="Regex pattern"
              />
              <input
                type="text"
                value={regexFlags}
                onChange={(e) => setRegexFlags(e.target.value)}
                className={INPUT_CLASS}
                placeholder="Flags (gi)"
              />
            </div>
            <textarea
              rows={3}
              value={regexTarget}
              onChange={(e) => setRegexTarget(e.target.value)}
              className={TEXTAREA_CLASS}
            />
            {err ? (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 font-mono text-xs text-rose-700">
                {err}
              </p>
            ) : (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5 font-mono text-xs">
                <span className="font-semibold text-indigo-700">
                  Matches ({matches.length}):{' '}
                </span>
                <span className="text-slate-900">
                  {matches.join(' | ') || 'No matches found'}
                </span>
              </div>
            )}
          </div>
        );
      }

      case 'iban-validator': {
        const res = validateIban(ibanVal);
        return (
          <div className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>IBAN Number</label>
              <input
                type="text"
                value={ibanVal}
                onChange={(e) => setIbanVal(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-3 font-mono text-xs">
              <div
                className={`rounded-xl border p-3.5 font-semibold ${
                  res.valid
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-rose-200 bg-rose-50 text-rose-800'
                }`}
              >
                Status: {res.valid ? 'VALID IBAN' : 'INVALID CHECKSUM'}
              </div>
              <div className={`${STAT_CARD_CLASS} text-slate-800`}>
                Country: <strong>{res.countryCode || '--'}</strong>
              </div>
              <div className={`${STAT_CARD_CLASS} text-slate-800 truncate`}>
                BBAN: <strong>{res.bban || '--'}</strong>
              </div>
            </div>
          </div>
        );
      }

      case 'phone-formatter': {
        const info = formatPhoneDetails(phoneVal);
        return (
          <div className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>Phone Number</label>
              <input
                type="text"
                value={phoneVal}
                onChange={(e) => setPhoneVal(e.target.value)}
                placeholder="03299931199"
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-3 font-mono text-xs">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5">
                <span className="text-[10px] font-semibold uppercase text-slate-500">
                  E.164 International
                </span>
                <p className="mt-1 font-bold text-indigo-700">{info.e164 || '--'}</p>
              </div>
              <div className={STAT_CARD_CLASS}>
                <span className="text-[10px] font-semibold uppercase text-slate-500">
                  WhatsApp Digits
                </span>
                <p className="mt-1 font-bold text-slate-900">{info.normalizedPk || '--'}</p>
              </div>
              <div className={STAT_CARD_CLASS}>
                <span className="text-[10px] font-semibold uppercase text-slate-500">
                  Local Pakistani
                </span>
                <p className="mt-1 font-bold text-slate-900">{info.localFormat || '--'}</p>
              </div>
            </div>
          </div>
        );
      }

      case 'http-status': {
        const q = httpFilter.trim().toLowerCase();
        const filteredCodes = q
          ? HTTP_CODES.filter(
              ([code, title, desc]) =>
                String(code).includes(q) ||
                title.toLowerCase().includes(q) ||
                desc.toLowerCase().includes(q),
            )
          : HTTP_CODES;
        return (
          <div className="space-y-3">
            <input
              type="text"
              value={httpFilter}
              onChange={(e) => setHttpFilter(e.target.value)}
              placeholder="Search HTTP code or title (e.g. 404, 200, gateway, rate)..."
              className={INPUT_CLASS}
            />
            <div className="space-y-2 max-h-96 overflow-y-auto studio-scroll">
              {filteredCodes.map(([code, title, desc]) => (
                <div
                  key={code}
                  className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 flex items-start gap-3"
                >
                  <span
                    className={`font-mono text-sm font-bold w-12 shrink-0 ${
                      code >= 500
                        ? 'text-rose-600'
                        : code >= 400
                          ? 'text-amber-600'
                          : 'text-emerald-600'
                    }`}
                  >
                    {code}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-900 uppercase">{title}</p>
                    <p className="font-mono text-[11px] text-slate-600 mt-0.5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'git-memo':
        return (
          <div className="space-y-2">
            {GIT_CHEAT_LIST.map(([cmd, desc]) => (
              <div
                key={cmd}
                className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <code className="font-mono text-xs font-semibold text-indigo-700">
                    {cmd}
                  </code>
                  <p className="text-xs text-slate-600 mt-0.5">{desc}</p>
                </div>
                <CopyButton text={cmd} />
              </div>
            ))}
          </div>
        );

      case 'device-info':
        return (
          <div className="grid sm:grid-cols-2 gap-3 font-mono text-xs">
            {[
              [
                'Screen Resolution',
                typeof window !== 'undefined'
                  ? `${window.screen.width} × ${window.screen.height}`
                  : '--',
              ],
              [
                'Viewport Inner',
                typeof window !== 'undefined'
                  ? `${window.innerWidth} × ${window.innerHeight}`
                  : '--',
              ],
              [
                'Device Pixel Ratio',
                typeof window !== 'undefined' ? String(window.devicePixelRatio) : '--',
              ],
              ['Language', typeof navigator !== 'undefined' ? navigator.language : 'en-US'],
              [
                'CPU Concurrency',
                typeof navigator !== 'undefined'
                  ? String(navigator.hardwareConcurrency || 'N/A')
                  : '--',
              ],
              [
                'Platform',
                typeof navigator !== 'undefined' ? navigator.platform || 'Browser' : '--',
              ],
            ].map(([k, v]) => (
              <div key={k} className={STAT_CARD_CLASS}>
                <span className="text-[10px] font-semibold uppercase text-slate-500">
                  {k}
                </span>
                <p className="mt-1 font-bold text-indigo-700">{v}</p>
              </div>
            ))}
          </div>
        );

      case 'text-diff':
      case 'xml-diff': {
        const left = activeTool.kind === 'xml-diff' ? prettifyXml(textA) : textA;
        const right = activeTool.kind === 'xml-diff' ? prettifyXml(textB) : textB;
        const diff = computeLineDiff(left, right);
        return (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <textarea
                rows={5}
                value={textA}
                onChange={(e) => setTextA(e.target.value)}
                className={TEXTAREA_CLASS}
              />
              <textarea
                rows={5}
                value={textB}
                onChange={(e) => setTextB(e.target.value)}
                className={TEXTAREA_CLASS}
              />
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs space-y-1 max-h-60 overflow-y-auto">
              {diff.map((d, i) => (
                <div
                  key={i}
                  className={
                    d.type === 'added'
                      ? 'rounded bg-emerald-100 text-emerald-900 px-2 py-0.5'
                      : d.type === 'removed'
                        ? 'rounded bg-rose-100 text-rose-900 px-2 py-0.5'
                        : 'text-slate-600 px-2 py-0.5'
                  }
                >
                  {d.type === 'added' ? '+ ' : d.type === 'removed' ? '- ' : '  '}
                  {d.line}
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'base64-file':
        return (
          <div className="space-y-4">
            <div className="rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-6 text-center space-y-3">
              <input
                ref={base64FileInputRef}
                type="file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    playGameSound('success');
                    setBase64FileDataUri(String(reader.result || ''));
                    setBase64FileMeta({
                      name: file.name,
                      sizeKb: Math.max(1, Math.round(file.size / 1024)),
                      type: file.type || 'application/octet-stream',
                    });
                  };
                  reader.readAsDataURL(file);
                }}
                className="sr-only"
              />
              <p className="text-sm font-bold text-slate-900">
                {base64FileMeta
                  ? `Loaded: ${base64FileMeta.name} (${base64FileMeta.sizeKb} KB · ${base64FileMeta.type})`
                  : 'Select Any Local Image, PDF, or File to Convert to Base64 Data URI'}
              </p>
              <button
                type="button"
                onClick={() => base64FileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>{base64FileMeta ? 'Choose Another File' : 'Choose File or Image'}</span>
              </button>
            </div>
            {base64FileDataUri && (
              <div className="space-y-3">
                {base64FileDataUri.startsWith('data:image/') && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={base64FileDataUri}
                      alt="Base64 file preview"
                      className="max-h-48 rounded-lg object-contain"
                    />
                  </div>
                )}
                <textarea
                  readOnly
                  rows={5}
                  value={base64FileDataUri}
                  className={TEXTAREA_CLASS}
                />
                <CopyButton text={base64FileDataUri} />
              </div>
            )}
          </div>
        );

      default: {
        let outputText = '';
        let errorMsg = '';
        void rollSeed;

        try {
          switch (activeTool.kind) {
            case 'base64-string':
              outputText =
                base64Dir === 'encode'
                  ? btoa(unescape(encodeURIComponent(textA)))
                  : decodeURIComponent(escape(atob(textA.trim())));
              break;
            case 'url-encoder':
              outputText =
                base64Dir === 'encode'
                  ? encodeURIComponent(textA)
                  : decodeURIComponent(textA);
              break;
            case 'url-parser': {
              const u = new URL(textA.trim());
              outputText = JSON.stringify(
                {
                  protocol: u.protocol,
                  host: u.host,
                  pathname: u.pathname,
                  searchParams: Object.fromEntries(u.searchParams.entries()),
                  hash: u.hash,
                },
                null,
                2,
              );
              break;
            }
            case 'html-entities':
              outputText =
                base64Dir === 'encode'
                  ? textA
                      .replace(/&/g, '&amp;')
                      .replace(/</g, '&lt;')
                      .replace(/>/g, '&gt;')
                      .replace(/"/g, '&quot;')
                      .replace(/'/g, '&#39;')
                  : textA
                      .replace(/&lt;/g, '<')
                      .replace(/&gt;/g, '>')
                      .replace(/&quot;/g, '"')
                      .replace(/&#39;/g, "'")
                      .replace(/&amp;/g, '&');
              break;
            case 'jwt-parser':
              outputText = JSON.stringify(decodeJwtToken(textA), null, 2);
              break;
            case 'basic-auth':
              outputText = `Authorization: Basic ${btoa(`${textA}:${secretInput}`)}`;
              break;
            case 'meta-tags':
              outputText = `<title>${textA}</title>\n<meta name="description" content="${textB}" />\n<meta property="og:title" content="${textA}" />\n<meta property="og:description" content="${textB}" />\n<meta name="twitter:card" content="summary_large_image" />`;
              break;
            case 'date-converter': {
              const trimmed = textA.trim();
              const d = /^\d+$/.test(trimmed)
                ? new Date(Number(trimmed) * (trimmed.length <= 10 ? 1000 : 1))
                : new Date(trimmed || baseTimestamp);
              const validDate = Number.isNaN(d.getTime()) ? new Date(baseTimestamp) : d;
              outputText = `ISO-8601: ${validDate.toISOString()}\nUnix (sec): ${Math.floor(validDate.getTime() / 1000)}\nUnix (ms): ${validDate.getTime()}\nUTC: ${validDate.toUTCString()}\nLocal: ${validDate.toString()}`;
              break;
            }
            case 'nato-alphabet':
              outputText = toNatoAlphabet(textA);
              break;
            case 'text-binary':
              if (base64Dir === 'encode') {
                outputText = Array.from(new TextEncoder().encode(textA))
                  .map((b) => b.toString(2).padStart(8, '0'))
                  .join(' ');
              } else {
                const bytes = textA
                  .trim()
                  .split(/\s+/)
                  .filter(Boolean)
                  .map((bits) => {
                    const n = parseInt(bits, 2);
                    if (Number.isNaN(n)) throw new Error(`Invalid binary byte: ${bits}`);
                    return n;
                  });
                outputText = new TextDecoder().decode(new Uint8Array(bytes));
              }
              break;
            case 'json-yaml':
              outputText = jsonToYaml(textA);
              break;
            case 'yaml-json':
              outputText = yamlToJson(textA);
              break;
            case 'json-csv':
              outputText = jsonToCsv(textA);
              break;
            case 'markdown-html':
              outputText = markdownToHtml(textA);
              break;
            case 'json-formatter': {
              const parsed = JSON.parse(textA);
              outputText =
                jsonMode === 'pretty'
                  ? JSON.stringify(parsed, null, 2)
                  : JSON.stringify(parsed);
              break;
            }
            case 'xml-formatter':
              outputText = prettifyXml(textA);
              break;
            case 'sql-prettify':
              outputText = formatSqlQuery(textA);
              break;
            case 'crontab-explainer': {
              const [m, h, dom, mon, dow] = (textA.trim() || '0 9 * * 1-5').split(/\s+/);
              outputText = `Minute: ${m || '*'}\nHour: ${h || '*'}\nDay of Month: ${dom || '*'}\nMonth: ${mon || '*'}\nDay of Week: ${dow || '*'}`;
              break;
            }
            case 'docker-compose': {
              const nameMatch = textA.match(/--name\s+([^\s]+)/);
              const portMatch = textA.match(/-p\s+([^\s]+)/);
              const img = textA.trim().split(/\s+/).pop() || 'node:22-alpine';
              outputText = `services:\n  ${nameMatch?.[1] || 'app'}:\n    image: ${img}\n    ports:\n      - "${portMatch?.[1] || '3000:3000'}"\n    restart: unless-stopped`;
              break;
            }
            case 'ipv6-ula': {
              const hex = Array.from(crypto.getRandomValues(new Uint8Array(5)))
                .map((b) => b.toString(16).padStart(2, '0'))
                .join('');
              outputText = `Prefix /48: fd${hex.slice(0, 2)}:${hex.slice(2, 6)}:${hex.slice(6, 10)}::/48\nGateway: fd${hex.slice(0, 2)}:${hex.slice(2, 6)}:${hex.slice(6, 10)}::1`;
              break;
            }
            case 'mac-generator':
              outputText = Array.from({ length: 5 }, () =>
                Array.from(crypto.getRandomValues(new Uint8Array(6)), (b, i) =>
                  (i === 0 ? (b & 0xfc) | 0x02 : b)
                    .toString(16)
                    .padStart(2, '0')
                    .toUpperCase(),
                ).join(':'),
              ).join('\n');
              break;
            case 'random-port':
              outputText = Array.from(
                { length: 5 },
                () =>
                  `Port ${1024 + (crypto.getRandomValues(new Uint16Array(1))[0] % 64500)}`,
              ).join('\n');
              break;
            case 'lorem-ipsum':
              outputText = Array.from(
                { length: loremParas },
                () =>
                  'Modern web engineering empowers businesses to run fast e-commerce catalogs, accurate inventory workflows, and responsive digital tools directly in the browser.',
              ).join('\n\n');
              break;
            case 'slugify':
              outputText = textA
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '');
              break;
            case 'text-statistics': {
              const words = textA.trim() ? textA.trim().split(/\s+/).length : 0;
              const lines = textA.split('\n').length;
              const bytes = new TextEncoder().encode(textA).length;
              outputText = `Characters: ${textA.length}\nWords: ${words}\nLines: ${lines}\nUTF-8 Bytes: ${bytes}`;
              break;
            }
          }
        } catch (e) {
          errorMsg = e instanceof Error ? e.message : 'Unable to parse input';
        }

        return (
          <div className="space-y-4">
            {(activeTool.kind === 'base64-string' ||
              activeTool.kind === 'url-encoder' ||
              activeTool.kind === 'html-entities' ||
              activeTool.kind === 'text-binary') && (
              <div className="flex gap-2">
                {(['encode', 'decode'] as const).map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => {
                      playGameSound('click');
                      setBase64Dir(dir);
                    }}
                    className={`rounded-xl border px-3.5 py-1.5 font-mono text-xs font-semibold uppercase transition-colors ${
                      base64Dir === dir
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {dir}
                  </button>
                ))}
              </div>
            )}

            {activeTool.kind === 'json-formatter' && (
              <div className="flex gap-2">
                {(['pretty', 'minify'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      playGameSound('click');
                      setJsonMode(m);
                    }}
                    className={`rounded-xl border px-3.5 py-1.5 font-mono text-xs font-semibold uppercase transition-colors ${
                      jsonMode === m
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}

            {activeTool.kind === 'lorem-ipsum' && (
              <div className="flex items-center gap-3">
                <label className="font-mono text-xs font-semibold text-slate-600">
                  Paragraphs:
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={loremParas}
                  onChange={(e) =>
                    setLoremParas(Math.max(1, Math.min(10, Number(e.target.value))))
                  }
                  className="w-24 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {activeTool.kind === 'basic-auth' ? (
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Username</label>
                  <input
                    type="text"
                    value={textA}
                    onChange={(e) => setTextA(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Password</label>
                  <input
                    type="text"
                    value={secretInput}
                    onChange={(e) => setSecretInput(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            ) : activeTool.kind === 'meta-tags' ? (
              <div className="space-y-3">
                <div>
                  <label className={LABEL_CLASS}>Page Title</label>
                  <input
                    type="text"
                    value={textA}
                    onChange={(e) => setTextA(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Meta Description</label>
                  <textarea
                    rows={3}
                    value={textB}
                    onChange={(e) => setTextB(e.target.value)}
                    className={TEXTAREA_CLASS}
                  />
                </div>
              </div>
            ) : (
              activeTool.kind !== 'ipv6-ula' &&
              activeTool.kind !== 'mac-generator' &&
              activeTool.kind !== 'random-port' &&
              activeTool.kind !== 'lorem-ipsum' && (
                <div>
                  <label className={LABEL_CLASS}>Input Source</label>
                  <textarea
                    rows={5}
                    value={textA}
                    onChange={(e) => setTextA(e.target.value)}
                    className={TEXTAREA_CLASS}
                  />
                </div>
              )
            )}

            {(activeTool.kind === 'ipv6-ula' ||
              activeTool.kind === 'mac-generator' ||
              activeTool.kind === 'random-port') && (
              <div>
                <button
                  type="button"
                  onClick={() => {
                    playGameSound('sector');
                    setRollSeed((s) => s + 1);
                  }}
                  className={PRIMARY_BTN_CLASS}
                >
                  Generate Fresh Batch
                </button>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                  Output
                </span>
                {outputText && <CopyButton text={outputText} />}
              </div>
              {errorMsg ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 font-mono text-xs text-rose-700">
                  {errorMsg}
                </div>
              ) : (
                <pre className={OUTPUT_PRE_CLASS}>{outputText}</pre>
              )}
            </div>
          </div>
        );
      }
    }
  };

  const suiteName = suite === 'x-tools' ? 'X-Tools' : 'IT-Tools';

  return (
    <SuiteShell
      activeSuite={suite === 'x-tools' ? 'xtools' : 'ittools'}
      title={activeTool.name}
      subtitle={suiteName}
      backHref="/"
      backLabel="Back"
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Clean Focused Single-Tool Header */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600">
              {categoryIcon(activeTool.category)}
              <span>{activeTool.category}</span>
            </span>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Instant Tool
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
            {activeTool.name}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {activeTool.description}
          </p>
        </section>

        {/* Bright Atelier Daylight Tool Execution Card */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7 text-slate-900 shadow-2xs">
          {renderToolWorkspace()}
        </section>
      </div>
    </SuiteShell>
  );
}
