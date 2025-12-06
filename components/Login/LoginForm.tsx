import React, { useState } from 'react';
import { Eye, EyeOff, ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import { InputField } from '../ui/InputField';
import { Checkbox } from '../ui/Checkbox';
import { Captcha } from './Captcha';
import { SupportSection } from './SupportSection';
import { GRADIENTS } from '../../constants';

interface LoginFormProps {
  isDark: boolean;
  onLoginSuccess: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ isDark, onLoginSuccess }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    rememberMe: false
  });
  const [isCaptchaValid, setIsCaptchaValid] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("Đăng nhập");
  const [errors, setErrors] = useState<{username?: string, password?: string}>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};
    
    // For demo purposes, we allow empty fields if just testing UI, 
    // but strictly adhering to prompt:
    if (!formData.username) newErrors.username = "Vui lòng nhập thông tin";
    if (!formData.password) newErrors.password = "Vui lòng nhập mật khẩu";
    if (!isCaptchaValid) {
        alert("Mã xác thực không đúng"); 
        return;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    setLoadingText(isDark ? "XÁC THỰC..." : "ĐANG XỬ LÝ...");
    
    setTimeout(() => setLoadingText(isDark ? "KIỂM TRA CHỨNG THƯ..." : "KẾT NỐI..."), 1000);
    setTimeout(() => {
      setIsLoading(false);
      setLoadingText("Đăng nhập");
      onLoginSuccess();
    }, 2000);
  };

  return (
    <div className="w-full max-w-[420px] mx-auto transition-all duration-500">
      
      <div className="mb-12">
         {/* Updated font-tech */}
         <h2 className={`text-4xl font-bold font-tech mb-3 tracking-tighter leading-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Đăng nhập
         </h2>
         <p className={`text-base font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Truy cập cổng thông tin SAV.Planner
         </p>
      </div>
      
      {/* --- FORM CONTENT --- */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <InputField
            label="Tên đăng nhập"
            placeholder="Mã định danh / Email"
            value={formData.username}
            onChange={(e) => {
              setFormData({...formData, username: e.target.value});
              if (errors.username) setErrors({...errors, username: undefined});
            }}
            error={errors.username}
            autoComplete="username"
            isDark={isDark}
            className="transition-opacity duration-300"
          />

          <div className="flex flex-col gap-2">
            <InputField
              label="Mật khẩu"
              type={showPassword ? 'text' : 'password'}
              placeholder="Nhập mật khẩu"
              value={formData.password}
              onChange={(e) => {
                setFormData({...formData, password: e.target.value});
                if (errors.password) setErrors({...errors, password: undefined});
              }}
              error={errors.password}
              autoComplete="current-password"
              isDark={isDark}
              icon={<Lock size={18} />}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`transition-colors focus:outline-none ${
                    isDark 
                      ? 'text-slate-500 hover:text-blue-400' 
                      : 'text-slate-400 hover:text-[#0056FF]'
                  }`}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              }
            />
            <div className="flex justify-between items-center px-1">
               <div className={`flex items-center gap-1.5 text-[11px] uppercase font-bold tracking-wider opacity-70 ${isDark ? 'text-emerald-500' : 'text-emerald-700'}`}>
                  <ShieldCheck size={14} />
                  <span>TLS 1.3 SECURE</span>
               </div>

              <a href="#" className={`text-sm hover:underline font-medium transition-colors ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-[#0056FF]'}`}>
                Quên mật khẩu?
              </a>
            </div>
          </div>

          <Captcha onValidate={setIsCaptchaValid} isDark={isDark} />

          <div className="pt-2">
            <Checkbox 
              id="remember-me"
              label="Ghi nhớ đăng nhập trên thiết bị này"
              checked={formData.rememberMe}
              onChange={(checked) => setFormData({...formData, rememberMe: checked})}
              isDark={isDark}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`
              w-full h-14 rounded-xl font-bold font-tech text-base uppercase tracking-widest transition-all transform duration-300
              hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none 
              flex items-center justify-center gap-3 group relative overflow-hidden mt-4
              ${isDark 
                ? 'text-white shadow-lg shadow-blue-900/30 hover:shadow-blue-900/50' 
                : 'text-white shadow-xl shadow-blue-200 hover:shadow-blue-300'
              }
            `}
            style={{ background: isDark ? GRADIENTS.neonSurge : GRADIENTS.midnightSurge }}
          >
            {/* Glossy Overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-50"></div>
            
            <span className="relative z-10 flex items-center gap-2">
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span className="font-mono text-xs">{loadingText}</span>
                </>
              ) : (
                <>
                  Đăng nhập
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </span>
          </button>
      </form>

      <div className={`my-10 h-px w-full ${isDark ? 'bg-gradient-to-r from-transparent via-slate-800 to-transparent' : 'bg-gradient-to-r from-transparent via-slate-200 to-transparent'}`}></div>

      <SupportSection isDark={isDark} />
    </div>
  );
};