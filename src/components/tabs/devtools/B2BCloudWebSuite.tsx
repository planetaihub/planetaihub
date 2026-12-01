import React, { useEffect, useState } from 'react';
import {
  CalendarClock,
  Cloud,
  FileJson,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import { CloudCostEstimatorTool } from './CloudCostEstimatorTool';
import {
  ComplianceGenerators,
  type ComplianceGeneratorId,
} from './ComplianceGenerators';
import { JwtCodecTool } from './JwtCodecTool';
import { JsonYamlTool } from './JsonYamlTool';
import { CronBuilderTool } from './CronBuilderTool';

export type B2BToolId =
  | 'cloud-cost'
  | 'jwt-codec'
  | 'json-yaml'
  | 'cron-builder'
  | 'compliance';

export interface DevToolsExternalTrigger {
  tool: B2BToolId;
  complianceTool?: ComplianceGeneratorId;
  nonce: number;
}

interface B2BCloudWebSuiteProps {
  externalToolTrigger?: DevToolsExternalTrigger | null;
}

interface B2BToolItem {
  id: B2BToolId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const B2B_TOOLS: B2BToolItem[] = [
  {
    id: 'cloud-cost',
    label: 'Cloud Egress & Storage Estimator',
    shortLabel: 'Cloud Cost',
    icon: Cloud,
  },
  {
    id: 'jwt-codec',
    label: 'JWT Inspector & Base64 Codec',
    shortLabel: 'JWT Codec',
    icon: KeyRound,
  },
  {
    id: 'json-yaml',
    label: 'JSON / YAML Formatter & Validator',
    shortLabel: 'JSON / YAML',
    icon: FileJson,
  },
  {
    id: 'cron-builder',
    label: 'Cron Expression Builder & Simulator',
    shortLabel: 'Cron Builder',
    icon: CalendarClock,
  },
  {
    id: 'compliance',
    label: '🛡️ Compliance & Web Generators',
    shortLabel: '🛡️ Compliance',
    icon: ShieldCheck,
  },
];

export const B2BCloudWebSuite: React.FC<B2BCloudWebSuiteProps> = ({
  externalToolTrigger,
}) => {
  const [activeTool, setActiveTool] = useState<B2BToolId>(
    externalToolTrigger?.tool || 'cloud-cost'
  );
  const [complianceTrigger, setComplianceTrigger] = useState<{
    generator?: ComplianceGeneratorId;
    nonce: number;
  } | null>(
    externalToolTrigger?.complianceTool
      ? {
          generator: externalToolTrigger.complianceTool,
          nonce: externalToolTrigger.nonce,
        }
      : null
  );

  useEffect(() => {
    if (!externalToolTrigger) return;
    setActiveTool(externalToolTrigger.tool);
    if (externalToolTrigger.complianceTool) {
      setComplianceTrigger({
        generator: externalToolTrigger.complianceTool,
        nonce: externalToolTrigger.nonce,
      });
    }
  }, [
    externalToolTrigger?.nonce,
    externalToolTrigger?.tool,
    externalToolTrigger?.complianceTool,
  ]);

  return (
    <div className="w-full max-w-full min-w-0 space-y-8">
      {/* 2-Column Mobile / 5-Column Desktop Utility Sub-Tab Grid */}
      <div className="w-full max-w-full rounded-2xl border border-slate-200 bg-slate-50/90 p-2 shadow-2xs">
        <div
          role="tablist"
          aria-label="B2B Cloud and Web utilities"
          className="grid w-full max-w-full grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5"
        >
          {B2B_TOOLS.map(({ id, label, shortLabel, icon: Icon }) => {
            const isSelected = activeTool === id;
            const isCompliance = id === 'compliance';
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTool(id)}
                className={`flex min-h-[44px] w-full min-w-0 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-center text-xs font-semibold leading-snug whitespace-normal transition-all ${
                  isCompliance ? 'col-span-2 sm:col-span-1' : ''
                } ${
                  isSelected
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {!isCompliance && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
                <span className="hidden md:inline">{label}</span>
                <span className="md:hidden">{shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Interactive Tool Container */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs">
        {activeTool === 'cloud-cost' && <CloudCostEstimatorTool />}
        {activeTool === 'jwt-codec' && <JwtCodecTool />}
        {activeTool === 'json-yaml' && <JsonYamlTool />}
        {activeTool === 'cron-builder' && <CronBuilderTool />}
        {activeTool === 'compliance' && (
          <ComplianceGenerators externalGeneratorTrigger={complianceTrigger} />
        )}
      </div>
    </div>
  );
};
