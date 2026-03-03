export function calculateMatchingPercentage(studentSkills, taskRequiredSkills) {
  if (!taskRequiredSkills || taskRequiredSkills.length === 0) {
    return 100;
  }

  if (!studentSkills || studentSkills.length === 0) {
    return 0;
  }

  const studentSkillNames = studentSkills.map((s) => s.name?.toLowerCase().trim());
  const taskSkillNames = taskRequiredSkills.map((s) => s.toLowerCase().trim());

  const matchedSkills = taskSkillNames.filter((skill) => studentSkillNames.includes(skill));
  const percentage = (matchedSkills.length / taskSkillNames.length) * 100;

  return Math.round(percentage);
}

export function recommendTasksForStudent(tasks, studentSkills) {
  const scored = tasks.map((task) => ({
    task,
    matchPercentage: calculateMatchingPercentage(studentSkills, task.requiredSkills || [])
  }));

  return scored.sort((a, b) => b.matchPercentage - a.matchPercentage);
}

export function recommendStudentsForTask(students, taskRequiredSkills) {
  const scored = students.map((student) => ({
    student,
    matchPercentage: calculateMatchingPercentage(student.skills || [], taskRequiredSkills || [])
  }));

  return scored.sort((a, b) => b.matchPercentage - a.matchPercentage);
}
