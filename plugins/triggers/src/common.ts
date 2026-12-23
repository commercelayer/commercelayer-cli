
export type Trigger = {
	action: string;
  trigger: string;
  /** The type of the attribute: a boolean trigger is sent as true, the others need a value */
  type: 'boolean' | 'string' | 'integer';
  description: string;
  resource?: string;
  /** Only for a trigger the latest API version doesn't have: the version that removed it, the ones that have it, and what the user is told */
  deprecated?: { since: string; versions: string[]; message: string };
}
