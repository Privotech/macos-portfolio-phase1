import React from 'react';

const SkillsApp = () => {
  const skillCategories = [
    {
      title: 'Frontend Engineering',
      skills: [
        { name: 'React / Next.js', level: 95 },
        { name: 'TypeScript / JavaScript', level: 90 },
        { name: 'HTML5 / CSS3', level: 95 },
        { name: 'Tailwind CSS', level: 92 },
        { name: 'Framer Motion', level: 86 },
      ],
    },
    {
      title: 'Backend Engineering',
      skills: [
        { name: 'Node.js / Express', level: 85 },
        { name: 'Python / Django', level: 80 },
        { name: 'PostgreSQL / MongoDB', level: 78 },
        { name: 'RESTful APIs / GraphQL', level: 86 },
      ],
    },
    {
      title: 'Tools & Design',
      skills: [
        { name: 'Git & GitHub', level: 90 },
        { name: 'Docker / Containers', level: 74 },
        { name: 'Cloud Deployment', level: 82 },
        { name: 'Figma / UI Systems', level: 88 },
      ],
    },
  ];

  return (
    <div className="w-full h-full bg-[#f5f5f7] dark:bg-[#1e1e20] text-[#1d1d1f] dark:text-[#f5f5f7] p-7 overflow-y-auto scrollbar-macos">
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Technical Skills</h1>

        {skillCategories.map((category) => (
          <div
            key={category.title}
            className="bg-white dark:bg-white/[0.05] p-6 rounded-2xl border border-black/10 dark:border-white/10"
          >
            <h2 className="text-base font-semibold mb-4">{category.title}</h2>
            <div className="space-y-4">
              {category.skills.map((skill) => (
                <div key={skill.name}>
                  <div className="flex justify-between text-[13px] mb-1.5">
                    <span className="font-medium">{skill.name}</span>
                    <span className="opacity-55 tabular-nums">{skill.level}%</span>
                  </div>
                  <div className="w-full h-2 bg-black/8 dark:bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[var(--macos-accent)] rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${skill.level}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SkillsApp;
