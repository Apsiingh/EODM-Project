import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { authService } from '../services/auth';
import { MOCK_SYSTEM_HEALTH } from '../utils/mockData';
import { Settings, Cpu, HardDrive, Database, ShieldCheck, Activity, Save, RefreshCw, Key, Lock, Eye, EyeOff, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export const SettingsAdmin = () => {
  const { showToast, logAudit } = useApp();

  const [tesseractLang, setTesseractLang] = useState('eng+hin+fra');
  const [minConfidence, setMinConfidence] = useState(85);
  const [autoApproveScore, setAutoApproveScore] = useState(98);

  // Change Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdError, setPwdError] = useState(null);
  const [pwdSuccess, setPwdSuccess] = useState(false);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    showToast('Platform & OCR Engine configuration saved', 'success');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdError(null);
    setPwdSuccess(false);

    // Client-side validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPwdError('All fields are required');
      return;
    }

    if (newPassword.length < 6) {
      setPwdError('New password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdError('New password and confirm password do not match');
      return;
    }

    if (currentPassword === newPassword) {
      setPwdError('New password must be different from the current password');
      return;
    }

    setPwdLoading(true);
    try {
      await authService.updatePassword({
        currentPassword,
        newPassword
      });
      setPwdSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password updated successfully', 'success');
      logAudit('Password Changed', 'User updated their account password');
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to update password';
      setPwdError(msg);
      showToast(msg, 'error');
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center space-x-2">
            <Settings className="w-5 h-5 text-brand-500" />
            <span>Administration & Infrastructure Health</span>
          </h2>
          <p className="text-xs text-slate-400">Configure Tesseract OCR thresholds, storage endpoints, and inspect microservices telemetry</p>
        </div>

        <button 
          onClick={() => showToast('Health check ping sent to all microservice workers', 'info')}
          className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center space-x-2"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Ping Services</span>
        </button>
      </div>

      {/* Change Password Section */}
      <form onSubmit={handleChangePassword} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
        <h3 className="font-bold text-sm text-slate-800 dark:text-white flex items-center space-x-2">
          <Key className="w-4 h-4 text-amber-500" />
          <span>Change Password</span>
        </h3>

        {/* Success Message */}
        {pwdSuccess && (
          <div className="flex items-center space-x-2 p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-xl text-xs text-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>Your password has been updated successfully.</span>
          </div>
        )}

        {/* Error Message */}
        {pwdError && (
          <div className="flex items-center space-x-2 p-3 bg-red-950/40 border border-red-800/60 rounded-xl text-xs text-red-300">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>{pwdError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Current Password */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Current Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type={showCurrentPwd ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => { setCurrentPassword(e.target.value); setPwdError(null); setPwdSuccess(false); }}
                placeholder="Enter current password"
                className="w-full pl-9 pr-9 py-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPwd(!showCurrentPwd)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showCurrentPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">New Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type={showNewPwd ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => { setNewPassword(e.target.value); setPwdError(null); setPwdSuccess(false); }}
                placeholder="Min 6 characters"
                className="w-full pl-9 pr-9 py-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowNewPwd(!showNewPwd)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Confirm New Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type={showConfirmPwd ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); setPwdError(null); setPwdSuccess(false); }}
                placeholder="Re-enter new password"
                className={`w-full pl-9 pr-9 py-2.5 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all ${
                  confirmPassword && newPassword !== confirmPassword
                    ? 'border-red-500 dark:border-red-500'
                    : confirmPassword && newPassword === confirmPassword
                      ? 'border-emerald-500 dark:border-emerald-500'
                      : 'border-slate-200 dark:border-slate-700'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPwd(!showConfirmPwd)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirmPassword && newPassword !== confirmPassword && (
              <p className="text-[10px] text-red-400 mt-1">Passwords do not match</p>
            )}
            {confirmPassword && newPassword === confirmPassword && (
              <p className="text-[10px] text-emerald-400 mt-1 flex items-center space-x-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>Passwords match</span>
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
          <button 
            type="submit"
            disabled={pwdLoading || !currentPassword || !newPassword || !confirmPassword}
            className="px-5 py-2 text-xs font-semibold rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 disabled:cursor-not-allowed text-white shadow-md shadow-amber-600/30 flex items-center space-x-1.5 transition-all"
          >
            {pwdLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating...</span>
              </>
            ) : (
              <>
                <Key className="w-4 h-4" />
                <span>Update Password</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Infrastructure Telemetry Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-sm text-slate-800 dark:text-white flex items-center space-x-2">
          <Activity className="w-4 h-4 text-emerald-500" />
          <span>Spring Boot & Microservice Cluster Health Monitor</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-xs space-y-1">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-800 dark:text-white">API Gateway</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">Online</span>
            </div>
            <p className="text-slate-400">Latency: {MOCK_SYSTEM_HEALTH.apiGateway.latencyMs}ms • Uptime: {MOCK_SYSTEM_HEALTH.apiGateway.uptime}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-xs space-y-1">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-800 dark:text-white">Golang OCR Service</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">Online</span>
            </div>
            <p className="text-slate-400">Workers: {MOCK_SYSTEM_HEALTH.ocrEngine.tesseractWorkers} • Queue Depth: {MOCK_SYSTEM_HEALTH.ocrEngine.queueDepth}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-xs space-y-1">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-800 dark:text-white">MinIO Storage Cluster</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">Online</span>
            </div>
            <p className="text-slate-400">Used: {MOCK_SYSTEM_HEALTH.storage.usedGb} GB / Free: {MOCK_SYSTEM_HEALTH.storage.freeGb} GB</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-xs space-y-1">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-800 dark:text-white">Redis 7 Cache</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">Online</span>
            </div>
            <p className="text-slate-400">Hit Rate: {MOCK_SYSTEM_HEALTH.cacheStore.hitRate} • Token Store Active</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-xs space-y-1">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-800 dark:text-white">RabbitMQ Broker</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">Online</span>
            </div>
            <p className="text-slate-400">Pending Messages: {MOCK_SYSTEM_HEALTH.messageBroker.pendingMessages} • Async Event Queue</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-xs space-y-1">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-800 dark:text-white">PostgreSQL 16 DB</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">Online</span>
            </div>
            <p className="text-slate-400">Active Pool: {MOCK_SYSTEM_HEALTH.database.connections} connections</p>
          </div>
        </div>
      </div>

      {/* Settings Form */}
      <form onSubmit={handleSaveSettings} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
        <h3 className="font-bold text-sm text-slate-800 dark:text-white flex items-center space-x-2">
          <Cpu className="w-4 h-4 text-brand-500" />
          <span>Tesseract v5 OCR Engine Configuration</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">OCR Language Packs</label>
            <input 
              type="text" 
              value={tesseractLang}
              onChange={(e) => setTesseractLang(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Min Confidence Flag Cutoff (%)</label>
            <input 
              type="number" 
              value={minConfidence}
              onChange={(e) => setMinConfidence(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Auto-Approve Threshold (%)</label>
            <input 
              type="number" 
              value={autoApproveScore}
              onChange={(e) => setAutoApproveScore(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
          <button 
            type="submit"
            className="px-5 py-2 text-xs font-semibold rounded-xl bg-brand-600 hover:bg-brand-500 text-white shadow-md shadow-brand-600/30 flex items-center space-x-1.5"
          >
            <Save className="w-4 h-4" />
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
};
