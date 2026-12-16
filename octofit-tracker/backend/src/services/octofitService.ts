import { Activity, Team, User, Workout } from '../models/index.js';

export async function listActivities() {
  return Activity.find().lean();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function serviceError(message: string, status: number) {
  return Object.assign(new Error(message), { status });
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw serviceError('Activity details are required', 400);

  const { userId, teamId, type, minutes } = input;
  const objectIdPattern = /^[a-f\d]{24}$/i;
  if (typeof userId !== 'string' || !objectIdPattern.test(userId)
    || typeof teamId !== 'string' || !objectIdPattern.test(teamId)) {
    throw serviceError('Valid userId and teamId are required', 400);
  }
  if (typeof type !== 'string' || type.trim().length === 0
    || typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes < 0) {
    throw serviceError('A valid activity type and minutes are required', 400);
  }

  const [user, team] = await Promise.all([
    User.exists({ _id: userId }),
    Team.exists({ _id: teamId }),
  ]);
  if (!user || !team) throw serviceError('The specified user or team was not found', 404);

  return Activity.create({
    user: userId,
    team: teamId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  const teams = await Team.find().lean();
  const memberIds = [...new Set(teams.flatMap((team) => team.members.map((member) => member.toString())))];
  const users = await User.find({ _id: { $in: memberIds } }).select('_id name').lean();
  const namesById = new Map(users.map((user) => [user._id.toString(), user.name]));

  return teams.map((team) => ({
    ...team,
    memberNames: team.members
      .map((member) => namesById.get(member.toString()))
      .filter((name): name is string => name !== undefined),
  }));
}

export async function createTeam(_input: unknown) {
  if (!isRecord(_input)) throw serviceError('Team details are required', 400);

  const { name, mascot } = _input;
  const members = _input.members ?? [];
  const objectIdPattern = /^[a-f\d]{24}$/i;
  if (typeof name !== 'string' || name.trim().length === 0
    || typeof mascot !== 'string' || mascot.trim().length === 0) {
    throw serviceError('A team name and mascot are required', 400);
  }
  if (!Array.isArray(members) || !members.every((member) => typeof member === 'string' && objectIdPattern.test(member))) {
    throw serviceError('Team members must be valid user IDs', 400);
  }

  const existingMembers = await Promise.all(members.map((member) => User.exists({ _id: member })));
  if (existingMembers.some((member) => !member)) throw serviceError('A team member was not found', 404);

  return Team.create({ name: name.trim(), mascot: mascot.trim(), members });
}

export async function getLeaderboard() {
  const teamsByPoints = await Activity.aggregate<{ teamName: string; totalPoints: number }>([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    {
      $lookup: {
        from: Team.collection.name,
        localField: '_id',
        foreignField: '_id',
        as: 'team',
      },
    },
    { $unwind: '$team' },
    { $sort: { totalPoints: -1, 'team.name': 1 } },
    { $project: { _id: 0, teamName: '$team.name', totalPoints: 1 } },
  ]);
  return teamsByPoints.map((entry, index) => ({ ...entry, rank: index + 1 }));
}

function focusForActivity(type: string) {
  const activityType = type.trim().toLowerCase();
  if (['run', 'running', 'cycle', 'cycling', 'walk', 'walking'].includes(activityType)) return 'endurance';
  return activityType;
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.trim().toLowerCase() }).lean();
  if (!user) throw serviceError('User was not found', 404);

  const [recentActivity, workouts] = await Promise.all([
    Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean(),
    Workout.find().lean(),
  ]);
  const focusReasons = new Map<string, string>([
    [user.fitnessGoal.toLowerCase(), `Supports your ${user.fitnessGoal} fitness goal${recentActivity ? ` and recent ${recentActivity.type} activity` : ''}.`],
  ]);
  if (recentActivity) {
    const activityFocus = focusForActivity(recentActivity.type);
    if (!focusReasons.has(activityFocus)) {
      focusReasons.set(activityFocus, `Based on your recent ${recentActivity.type} activity.`);
    }
  }

  return [...focusReasons].flatMap(([focus, reason]) =>
    workouts
      .filter((workout) => workout.focus.toLowerCase() === focus)
      .map((workout) => ({ ...workout, reason })),
  );
}

export { User };
