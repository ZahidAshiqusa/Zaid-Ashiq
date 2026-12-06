'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  Download,
  Play,
  Plus,
  Shield,
  Trash2,
  Upload,
  Workflow,
  Zap,
} from 'lucide-react';
import { SuiteShell } from '@/components/SuiteShell';
import {
  CYBER_OPERATIONS,
  calculateShannonEntropy,
  runCyberRecipe,
  type CyberOperation,
  type RecipeStep,
} from '@/lib/cybertools/engine';

interface CyberToolRunnerProps {
  operationId: string;
  recipeMode?: boolean;
}

function defaultParamsForOp(op: CyberOperation): Record<string, string> {
  const params: Record<string, string> = {};
  for (const p of op.params ?? []) {
    params[p.key] = p.defaultValue;
  }
  return params;
}

export function CyberToolRunner({
  operationId,
  recipeMode = false,
}: CyberToolRunnerProps) {
  const primaryOp = useMemo(
    () =>
      CYBER_OPERATIONS.find((o) => o.id === operationId) ?? CYBER_OPERATIONS[0],
    [operationId],
  );

  const [steps, setSteps] = useState<RecipeStep[]>(() => [
    { opId: primaryOp.id, params: defaultParamsForOp(primaryOp) },
  ]);
  const [input, setInput] = useState<string>(() => primaryOp.sampleInput);
  const [output, setOutput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [autoBake, setAutoBake] = useState<boolean>(true);
  const [baking, setBaking] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [nextStepOpId, setNextStepOpId] = useState<string>('to-hex');
  const [showChainDrawer, setShowChainDrawer] = useState<boolean>(recipeMode);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const executeRecipe = useCallback(
    async (currentInput: string, currentSteps: RecipeStep[]) => {
      if (currentSteps.length === 0) {
        setOutput(currentInput);
        setErrorMsg('');
        return;
      }
      setBaking(true);
      try {
        const res = await runCyberRecipe(currentInput, currentSteps);
        setOutput(res.output);
        setErrorMsg('');
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Operation execution failed.',
        );
      } finally {
        setBaking(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!autoBake) return;
    let active = true;
    const timer = window.setTimeout(() => {
      if (active) {
        void executeRecipe(input, steps);
      }
    }, 90);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [autoBake, input, steps, executeRecipe]);

  const inputStats = useMemo(() => calculateShannonEntropy(input), [input]);
  const outputStats = useMemo(() => calculateShannonEntropy(output), [output]);

  const handleParamChange = (stepIdx: number, key: string, value: string) => {
    setSteps((prev) =>
      prev.map((step, idx) =>
        idx === stepIdx
          ? { ...step, params: { ...step.params, [key]: value } }
          : step,
      ),
    );
  };

  const handleAddChainedStep = () => {
    const op = CYBER_OPERATIONS.find((o) => o.id === nextStepOpId);
    if (!op) return;
    setSteps((prev) => [
      ...prev,
      { opId: op.id, params: defaultParamsForOp(op) },
    ]);
  };

  const handleRemoveStep = (idx: number) => {
    setSteps((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSwap = () => {
    if (!output) return;
    setInput(output);
  };

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadOutput = () => {
    if (!output) return;
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${recipeMode ? 'cyber-recipe' : primaryOp.id}-output.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg('Please select a file smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setInput(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const pageTitle = recipeMode ? 'CyberChef Recipe Workbench' : primaryOp.name;
  const pageDesc = recipeMode
    ? 'Build a multi-step sequence of encoding, cipher, hash, compression, and forensics operations with live Auto-Bake.'
    : primaryOp.description;

  return (
    <SuiteShell
      activeSuite="cybertools"
      title={pageTitle}
      subtitle="CyberTools"
      backHref="/"
      backLabel="Back"
    >
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Clean Focused Header */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-violet-700">
              {recipeMode ? (
                <Workflow className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Shield className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                CyberTools · {recipeMode ? 'Multi-Step Recipe' : primaryOp.category}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {pageTitle}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
              {pageDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAutoBake((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                autoBake
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
              }`}
            >
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Auto-Bake: {autoBake ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              onClick={() => void executeRecipe(input, steps)}
              disabled={baking}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-700 disabled:opacity-60 transition-colors"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{baking ? 'Baking...' : 'Bake'}</span>
            </button>
          </div>
        </section>

        {/* Active Step Controls & Optional Recipe Chaining */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {steps.length === 1
                  ? 'Operation Settings'
                  : `Active Recipe Pipeline (${steps.length} Steps)`}
              </h2>
              <p className="text-xs text-slate-500">
                Data flows top-to-bottom through each step below.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowChainDrawer((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-violet-300 hover:text-violet-700 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {showChainDrawer ? 'Hide Step Adder' : 'Chain Another Operation'}
              </span>
            </button>
          </div>

          <div className="space-y-3">
            {steps.map((step, idx) => {
              const opDef = CYBER_OPERATIONS.find((o) => o.id === step.opId);
              if (!opDef) return null;
              return (
                <div
                  key={`${step.opId}-${idx}`}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-900 font-mono text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-bold text-slate-900 truncate">
                        {opDef.name}
                      </span>
                      <span className="text-xs text-slate-500 hidden sm:inline">
                        ({opDef.category})
                      </span>
                    </div>
                    {steps.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveStep(idx)}
                        aria-label={`Remove step ${idx + 1}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {opDef.params && opDef.params.length > 0 && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {opDef.params.map((param) => (
                        <div key={param.key} className="space-y-1">
                          <label
                            htmlFor={`cyber-param-${idx}-${param.key}`}
                            className="block text-xs font-semibold text-slate-700"
                          >
                            {param.label}
                          </label>
                          {param.type === 'select' ? (
                            <select
                              id={`cyber-param-${idx}-${param.key}`}
                              value={step.params[param.key] ?? param.defaultValue}
                              onChange={(e) =>
                                handleParamChange(idx, param.key, e.target.value)
                              }
                              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
                            >
                              {(param.options ?? []).map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              id={`cyber-param-${idx}-${param.key}`}
                              type={param.type}
                              value={step.params[param.key] ?? param.defaultValue}
                              onChange={(e) =>
                                handleParamChange(idx, param.key, e.target.value)
                              }
                              placeholder={param.placeholder}
                              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {showChainDrawer && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 border-t border-slate-200 pt-4">
              <select
                value={nextStepOpId}
                onChange={(e) => setNextStepOpId(e.target.value)}
                aria-label="Choose next operation to chain"
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none"
              >
                {CYBER_OPERATIONS.map((op) => (
                  <option key={op.id} value={op.id}>
                    {op.category} — {op.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddChainedStep}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-violet-700 transition-colors whitespace-nowrap"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Step</span>
              </button>
            </div>
          )}
        </section>

        {/* Clean Input / Output Workbench */}
        <div className="grid gap-5 lg:grid-cols-2">
          {/* Input Panel */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Input</h2>
                <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {inputStats.bytes} bytes · Entropy {inputStats.entropy}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Load File</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInput('')}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={11}
              spellCheck={false}
              placeholder="Paste text, Base64, Hex, JWT, logs, or load a local file..."
              aria-label="CyberTools Input"
              className="w-full flex-1 rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/15 resize-y"
            />
          </div>

          {/* Output Panel */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Output</h2>
                <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {outputStats.bytes} bytes · Entropy {outputStats.entropy}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSwap}
                  disabled={!output}
                  title="Send output back to input"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Swap</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!output}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadOutput}
                  disabled={!output}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Save</span>
                </button>
              </div>
            </div>

            {errorMsg ? (
              <div
                role="alert"
                className="flex-1 rounded-xl border border-rose-200 bg-rose-50 p-4 font-mono text-xs sm:text-sm text-rose-800"
              >
                {errorMsg}
              </div>
            ) : (
              <pre
                aria-label="CyberTools Output"
                className="flex-1 min-h-[250px] max-h-[420px] overflow-auto rounded-xl border border-slate-800 bg-slate-900 p-4 font-mono text-xs sm:text-sm text-slate-100 whitespace-pre-wrap break-all"
              >
                {output || 'Output will appear here after baking.'}
              </pre>
            )}
          </div>
        </div>
      </div>
    </SuiteShell>
  );
}
