import {
  BrainCircuit,
  Code2,
  ImagePlus,
  ScanEye,
  Search,
  Sparkles,
  Wrench,
} from 'lucide-react';

interface Props {
  phase: string;
}

function getActivity(phase: string) {
  const normalized = phase.toLowerCase();
  if (normalized.includes('research')) {
    return {
      icon: Search,
      title: 'Researching the web',
      detail: 'Gathering and reviewing sources',
    };
  }
  if (normalized.includes('search')) {
    const query = phase
      .replace(/^(searching:?\s*|calling\s*)/i, '')
      .replace(/\.\.\.$/, '');
    return {
      icon: Search,
      title: 'Searching the web',
      detail: query || 'Finding relevant sources',
    };
  }
  if (normalized.includes('analy') && normalized.includes('image')) {
    return {
      icon: ScanEye,
      title: 'Analyzing your image',
      detail: 'Looking for visual details',
    };
  }
  if (normalized.includes('image')) {
    return {
      icon: ImagePlus,
      title: 'Creating your image',
      detail: 'Turning your description into an image',
    };
  }
  if (
    normalized.includes('code')
    || normalized.includes('script')
    || normalized.includes('python')
    || normalized.includes('shell_exec')
    || normalized.includes('file_write')
  ) {
    return {
      icon: Code2,
      title: normalized.includes('writing') ? 'Writing code' : 'Working with code',
      detail: 'Planning and checking the next step',
    };
  }
  if (normalized.includes('tool') || normalized.includes('calling')) {
    return {
      icon: Wrench,
      title: 'Using a tool',
      detail: phase.replace(/^calling\s*/i, '').replace(/\.\.\.$/, ''),
    };
  }
  if (normalized.includes('think') || normalized.includes('agent')) {
    return {
      icon: BrainCircuit,
      title: 'Thinking through your request',
      detail: 'Preparing a helpful response',
    };
  }
  return {
    icon: Sparkles,
    title: 'Generating your response',
    detail: 'Putting together an answer',
  };
}

export function StreamingDots({ phase }: Props) {
  const activity = getActivity(phase);
  const ActivityIcon = activity.icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-3 rounded-xl px-3 py-2.5 animate-in fade-in duration-300"
      style={{
        background: 'var(--color-bg-secondary)',
        border: '1px solid var(--color-border)',
      }}
    >
      <div
        className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full"
        style={{ background: 'var(--color-accent-subtle)' }}
      >
        <span
          className="absolute inset-0 rounded-full animate-ping motion-reduce:animate-none"
          style={{ background: 'var(--color-accent)', opacity: 0.16 }}
        />
        <ActivityIcon
          size={17}
          className="relative animate-pulse motion-reduce:animate-none"
          style={{ color: 'var(--color-accent)' }}
        />
      </div>
      <div className="min-w-0">
        <div className="text-xs font-medium" style={{ color: 'var(--color-text)' }}>
          {activity.title}
        </div>
        <div className="flex min-w-0 items-center gap-1.5 text-[11px]" style={{ color: 'var(--color-text-tertiary)' }}>
          <span className="truncate">{activity.detail}</span>
          <span className="flex shrink-0 gap-0.5" aria-hidden="true">
            {[0, 1, 2].map((index) => (
              <span
                key={index}
                className="h-1 w-1 rounded-full animate-bounce motion-reduce:animate-none"
                style={{
                  background: 'var(--color-accent)',
                  animationDelay: `${index * 120}ms`,
                }}
              />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
