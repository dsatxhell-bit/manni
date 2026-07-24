export type SubscriptionStatus='free'|'pro';
export interface Profile{id:string;email:string;subscription_status:SubscriptionStatus;stripe_customer_id:string|null;stripe_subscription_id:string|null;is_admin:boolean;created_at:string}
export interface Supplier{id:string;name:string;region:string;ship_time_min:number;ship_time_max:number;min_order_qty:number;reliability_score:number;notes:string;last_checked_at:string}
export interface Pick{id:string;title:string;category:string;image_url:string|null;landed_cost:number;tariff_rate:number;tariff_exposure:number;retail_price:number;margin_percent:number;saturation_level:'low'|'medium'|'high';sourcing_country:string;supplier_id:string|null;methodology_notes:string;published_at:string;is_pro_only:boolean;suppliers?:Supplier|null}
export interface TariffRate{id:string;sourcing_country:string;rate_percent:number;updated_at:string;source_note:string}
