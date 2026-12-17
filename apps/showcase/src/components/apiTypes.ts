export interface ApiPropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export interface ApiEventRow {
  name: string;
  payload?: string;
  description: string;
}

export interface ApiSlotRow {
  name: string;
  props?: string;
  description: string;
}

export interface ApiAttributeRow {
  attribute: string;
  values?: string;
  description: string;
}

export interface ApiClassRow {
  className: string;
  description: string;
}
