const moduleId = new URLSearchParams(location.search).get('module');
const moduleCategory = moduleId === 'study' ? '学习' : moduleId === 'work' ? '工作' : '';
if (moduleId === 'study' || moduleId === 'work') document.documentElement.className = 'module-plan';
else if (parent.location.hash !== '#daily-plan') document.documentElement.className = 'compact';
