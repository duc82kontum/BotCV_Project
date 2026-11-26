import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Target, ArrowRight, FileCheck, Brain, Zap } from 'lucide-react';
import { AppContext } from '../context/AppContext';

const AIFeaturesBanner = () => {
  const { t } = useContext(AppContext);
  const navigate = useNavigate();

  return (
    <section className="container mx-auto px-4 my-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Card 1: AI CV Parsing */}
        <div className="relative rounded-3xl p-6 sm:p-8 bg-linear-to-br from-purple-900 via-indigo-900 to-blue-950 text-white overflow-hidden shadow-xl group">
          {/* Ambient Glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl pointer-events-none -translate-y-12 translate-x-12"></div>

          <div className="relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-500/30 border border-purple-400/30 rounded-full text-xs font-bold text-purple-200 mb-4 backdrop-blur-xs">
              <Sparkles size={13} className="text-purple-300 animate-pulse" />
              <span>{t.aiBanner.parsingBadge}</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-black mb-3 tracking-tight">
              {t.aiBanner.parsingTitle} <br />
              <span className="text-purple-300 font-extrabold text-xl sm:text-2xl">{t.aiBanner.parsingSubTitle}</span>
            </h3>

            <p className="text-gray-300 text-sm font-medium leading-relaxed mb-6 max-w-md">
              {t.aiBanner.parsingDesc}
            </p>

            <button
              onClick={() => navigate('/cv-parsing')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-linear-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white rounded-xl font-bold text-xs sm:text-sm transition-all shadow-lg shadow-purple-500/30 active:scale-95 cursor-pointer"
            >
              <span>{t.aiBanner.parsingBtn}</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Card 2: AI Job Matching */}
        <div className="relative rounded-3xl p-6 sm:p-8 bg-linear-to-br from-blue-900 via-sky-900 to-indigo-950 text-white overflow-hidden shadow-xl group">
          {/* Ambient Glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none -translate-y-12 translate-x-12"></div>

          <div className="relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-500/30 border border-sky-400/30 rounded-full text-xs font-bold text-sky-200 mb-4 backdrop-blur-xs">
              <Brain size={13} className="text-cyan-300 animate-pulse" />
              <span>{t.aiBanner.matchBadge}</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-black mb-3 tracking-tight">
              {t.aiBanner.matchTitle} <br />
              <span className="text-cyan-300 font-extrabold text-xl sm:text-2xl">{t.aiBanner.matchSubTitle}</span>
            </h3>

            <p className="text-gray-300 text-sm font-medium leading-relaxed mb-6 max-w-md">
              {t.aiBanner.matchDesc}
            </p>

            <button
              onClick={() => navigate('/search')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-linear-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-xl font-bold text-xs sm:text-sm transition-all shadow-lg shadow-blue-500/30 active:scale-95 cursor-pointer"
            >
              <span>{t.aiBanner.matchBtn}</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};

export default AIFeaturesBanner;
