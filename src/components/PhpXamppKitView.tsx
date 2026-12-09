import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Copy, Database, Download, FileCode2, FolderTree } from 'lucide-react';
import { api } from '../lib/api.ts';
import type { PhpKitFile } from '../types.ts';

interface PhpXamppKitViewProps {
  standalone?: boolean;
  onBackHome?: () => void;
}

export const PhpXamppKitView: React.FC<PhpXamppKitViewProps> = ({ standalone = false, onBackHome }) => {
  const [files, setFiles] = useState<PhpKitFile[]>([]);
  const [selectedPath, setSelectedPath] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api
      .getPhpKitFiles()
      .then((list) => {
        setFiles(list);
        if (list[0]) setSelectedPath(list[0].path);
      })
      .catch(() => {});
  }, []);

  const activeFile = files.find((f) => f.path === selectedPath) ?? files[0] ?? null;

  async function handleCopy() {
    if (!activeFile) return;
    await navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className={standalone ? 'min-h-screen bg-slate-50' : ''}>
      {standalone && (
        <header className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between">
          <div className="font-display font-bold text-lg text-blue-900">Student Management System</div>
          {onBackHome && (
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </button>
          )}
        </header>
      )}

      <div className={standalone ? 'max-w-7xl mx-auto px-6 py-8 space-y-6' : 'space-y-6'}>
        {/* Header Summary */}
        <div className="p-6 rounded-xl bg-white border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 mb-1">
              <Database className="w-4 h-4" />
              <span>XAMPP · PHP 8 · MySQL 8-Table Schema</span>
            </div>
            <h2 className="font-display font-bold text-xl text-slate-900">
              PHP, MySQL &amp; XAMPP Deployment Source Kit
            </h2>
            <p className="text-xs text-slate-600 mt-1 max-w-2xl">
              Complete normalized SQL schema (Users, Students, Teachers, Courses, Attendance, Examinations, Marks, Fees),
              PDO database connector, authentication scripts, and REST CRUD handlers for local XAMPP hosting.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const sqlFile = files.find((f) => f.path.endsWith('.sql'));
              if (!sqlFile) return;
              const blob = new Blob([sqlFile.content], { type: 'application/sql;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'student_management_system.sql';
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download .SQL File</span>
          </button>
        </div>

        {/* Folder Tree + Code Viewer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            <div className="p-4 rounded-xl bg-white border border-slate-200">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-3">
                <FolderTree className="w-4 h-4 text-blue-700" />
                <span>Source Files</span>
              </div>
              <div className="space-y-1">
                {files.map((file) => {
                  const active = file.path === activeFile?.path;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelectedPath(file.path)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-mono transition-colors flex items-center gap-2 cursor-pointer ${
                        active ? 'bg-blue-700 text-white font-semibold' : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{file.path}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-white border border-slate-200 space-y-2.5 text-xs text-slate-600">
              <div className="font-display font-semibold text-sm text-slate-900">XAMPP Quick Setup</div>
              <p>1. Open XAMPP Control Panel and start Apache &amp; MySQL.</p>
              <p>2. Open phpMyAdmin and import student_management_system.sql.</p>
              <p>3. Copy the PHP files into htdocs/student-management-system/.</p>
              <p>4. Launch http://localhost/student-management-system/ in your browser.</p>
            </div>
          </div>

          <div className="lg:col-span-8 rounded-xl bg-slate-950 text-slate-100 border border-slate-800 overflow-hidden flex flex-col">
            {activeFile && (
              <>
                <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-semibold text-blue-300 truncate">{activeFile.path}</div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">{activeFile.description}</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy Code'}</span>
                  </button>
                </div>
                <pre className="p-5 text-xs font-mono leading-relaxed overflow-x-auto max-h-[540px] text-slate-200">
                  <code>{activeFile.content}</code>
                </pre>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
