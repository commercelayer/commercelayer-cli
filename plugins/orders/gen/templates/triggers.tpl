
type Trigger = {
	action: string;
  trigger: string;
  type: 'boolean' | 'string' | 'integer';
  description: string;
  /** Only for a trigger the latest API version doesn't have: the version that removed it, the ones that have it, and what the user is told */
  deprecated?: { since: string; versions: string[]; message: string };
}


const triggers: Record<string, Trigger> = {
  ##__TRIGGERS__##
}


export { triggers, type Trigger }



export type ActionType =
  ##__ACTION__##
