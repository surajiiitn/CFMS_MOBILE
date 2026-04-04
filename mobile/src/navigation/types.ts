export type RootStackParamList = {
  Intro: undefined;
  Login: undefined;
  Register: undefined;
  Dashboard: undefined;
  Jobs: undefined;
  JobDetails: { id: string };
  CreateJob: undefined;
  Profile: undefined;
  Workspace: { id?: string } | undefined;
};
