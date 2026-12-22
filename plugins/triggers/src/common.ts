
export type Trigger = {
	action: string;
  trigger: string;
  /** The type of the attribute: a boolean trigger is sent as true, the others need a value */
  type: 'boolean' | 'string' | 'integer';
  description: string;
  resource?: string;
}
