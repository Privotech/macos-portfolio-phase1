import React, { Suspense } from 'react';

const AboutApp = React.lazy(() => import('../../apps/AboutApp'));
const AboutMacApp = React.lazy(() => import('../../apps/AboutMacApp'));
const FinderApp = React.lazy(() => import('../../apps/FinderApp'));
const SafariApp = React.lazy(() => import('../../apps/SafariApp'));
const TerminalApp = React.lazy(() => import('../../apps/TerminalApp'));
const SettingsApp = React.lazy(() => import('../../apps/SettingsApp'));
const MessagesApp = React.lazy(() => import('../../apps/MessagesApp'));
const MailApp = React.lazy(() => import('../../apps/MailApp'));
const MusicApp = React.lazy(() => import('../../apps/MusicApp'));
const NotesApp = React.lazy(() => import('../../apps/NotesApp'));
const CalendarApp = React.lazy(() => import('../../apps/CalendarApp'));
const CalculatorApp = React.lazy(() => import('../../apps/CalculatorApp'));
const ProjectsApp = React.lazy(() => import('../../apps/ProjectsApp'));
const SkillsApp = React.lazy(() => import('../../apps/SkillsApp'));
const ResumeApp = React.lazy(() => import('../../apps/ResumeApp'));
const ContactApp = React.lazy(() => import('../../apps/ContactApp'));
const VSCodeApp = React.lazy(() => import('../../apps/VSCodeApp'));

const WindowContent = ({ id, title }) => {
  const renderContent = () => {
    switch (id) {
      case 'about':
        return <AboutApp />;
      case 'about-mac':
        return <AboutMacApp />;
      case 'finder':
        return <FinderApp />;
      case 'safari':
        return <SafariApp />;
      case 'terminal':
        return <TerminalApp />;
      case 'settings':
        return <SettingsApp />;
      case 'vscode':
        return <VSCodeApp />;
      case 'messages':
        return <MessagesApp />;
      case 'mail':
        return <MailApp />;
      case 'music':
        return <MusicApp />;
      case 'notes':
        return <NotesApp />;
      case 'calendar':
        return <CalendarApp />;
      case 'calculator':
        return <CalculatorApp />;
      case 'projects':
        return <ProjectsApp />;
      case 'skills':
        return <SkillsApp />;
      case 'resume':
        return <ResumeApp />;
      case 'contact':
        return <ContactApp />;
      default:
        return (
          <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--macos-surface-solid)] text-[var(--macos-text)] gap-2 p-6">
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="text-sm opacity-60 text-center max-w-xs">
              Application ready.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="w-full h-full bg-[var(--macos-surface-solid)] overflow-hidden">
      <Suspense
        fallback={
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-5 h-5 border-2 border-[var(--macos-accent)] border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        {renderContent()}
      </Suspense>
    </div>
  );
};

export default WindowContent;
