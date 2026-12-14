// Generated from docs/backend-openapi.json. Run python scripts/generate_contract.py.
export type ApiSchemas = {
  "AccountInvitationInput": { "email": string; "role": "district_admin" | "developer_admin"; "organization_id"?: (string | null) };
  "AlertDecision": { "expected_version": number; "status": "acknowledged" | "resolved"; "reason": string };
  "AreaInput": { "district_id": string; "collector_id"?: (string | null); "name": string; "sector": string; "address": string; "latitude"?: (number | string | null); "longitude"?: (number | string | null) };
  "AreaInputUpdate": { "district_id": string; "collector_id"?: (string | null); "name": string; "sector": string; "address": string; "latitude"?: (number | string | null); "longitude"?: (number | string | null); "expected_version": number };
  "BinInput": { "location_id": string; "label": string };
  "Body_upload_v1_files_post": { "file": string };
  "Breakdown": { "waste_type": ApiSchemas["WasteType"]; "event_count": number; "weight_kg": string };
  "BusinessVerification": { "status": "pending" | "verified" | "rejected"; "reason": string; "authorized_waste_types"?: Array<ApiSchemas["WasteType"]> };
  "CollectionInput": { "source_id"?: (string | null); "district_id": string; "area_id"?: (string | null); "driver_id"?: (string | null); "route_id"?: (string | null); "location_id"?: (string | null); "scheduled_date": string; "window_start": string; "window_end": string; "address": string; "sector": string; "waste_types": Array<ApiSchemas["WasteType"]>; "estimated_kg": (number | string); "priority"?: "normal" | "high"; "notes"?: string };
  "CollectionInputUpdate": { "source_id"?: (string | null); "district_id": string; "area_id"?: (string | null); "driver_id"?: (string | null); "route_id"?: (string | null); "location_id"?: (string | null); "scheduled_date": string; "window_start": string; "window_end": string; "address": string; "sector": string; "waste_types": Array<ApiSchemas["WasteType"]>; "estimated_kg": (number | string); "priority"?: "normal" | "high"; "notes"?: string; "expected_version": number };
  "CollectionTransition": { "expected_version": number; "status": "pending" | "in_progress" | "completed" | "delayed" | "cancelled"; "actual_kg"?: (number | string | null); "reason"?: string };
  "CollectionView": { "collector_id": string; "source_id"?: (string | null); "district_id": string; "area_id"?: (string | null); "driver_id"?: (string | null); "route_id"?: (string | null); "payer_id"?: (string | null); "location_id"?: (string | null); "scheduled_date": string; "window_start": string; "window_end": string; "address": string; "sector": string; "waste_types": Array<unknown>; "estimated_kg": string; "actual_kg"?: (string | null); "status": string; "priority": string; "notes": string; "completed_at"?: (string | null); "started_at"?: (string | null); "proof_file_ids": Array<unknown>; "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean };
  "CollectorDriverView": { "full_name": string; "phone": string; "email"?: (string | null); "vehicle_type": string; "vehicle_registration"?: (string | null); "status": string; "shifts": Array<unknown>; "user_id"?: (string | null); "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean; "organization_id": string };
  "CollectorRouteView": { "name": string; "driver_id"?: (string | null); "district_id": string; "sector": string; "notes": string; "stops": Array<unknown>; "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean; "organization_id": string };
  "CompanyProfile": { "country_code": string; "district": string; "sector": string; "address": string; "contact_phone": string; "name": string; "legal_name": string; "registration_number": string; "business_type": "hotel" | "hospital" | "factory" | "supermarket" | "office" | "other"; "contact_email": string };
  "CompanyRegistration": { "full_name": string; "phone": string; "password": string; "terms_accepted": true; "account_type"?: "generator" | "collector" | "buyer"; "email": string; "company": ApiSchemas["CompanyProfile"] };
  "CompanyView": { "id": string; "name": string; "business_type": string; "legal_name": (string | null); "registration_number": (string | null); "contact_email": (string | null); "contact_phone": (string | null); "country_code": (string | null); "district": (string | null); "sector": (string | null); "address": (string | null); "is_sandbox": boolean; "onboarding_completed_at": (string | null) };
  "ComplianceObligationView": { "title": string; "description": string; "due_date": string; "status": string; "evidence_reference"?: (string | null); "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean; "organization_id": string };
  "ContactInput": { "full_name": string; "email": string; "subject": string; "message": string; "website"?: (string | null) };
  "ContactMessageView": { "full_name": string; "email": string; "website"?: (string | null); "subject": string; "message": string; "status": string; "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean };
  "DeviceInput": { "bin_id": string; "serial_number": string; "is_simulated"?: boolean };
  "DeviceLogin": { "device_id": string; "provisioning_key": string };
  "DeviceView": { "id": string; "bin_id": string; "serial_number": string; "is_simulated": boolean; "is_active": boolean; "last_seen_at": (string | null); "status": "online" | "offline" };
  "DistrictInput": { "name": string; "country_code"?: string; "province": string; "sectors"?: Array<string>; "contact_phone"?: (string | null); "address"?: (string | null) };
  "DistrictInputUpdate": { "name": string; "country_code"?: string; "province": string; "sectors"?: Array<string>; "contact_phone"?: (string | null); "address"?: (string | null); "expected_version": number };
  "DistrictPayerView": { "district_id": string; "organization_id"?: (string | null); "name": string; "payer_type": string; "category": string; "phone": string; "email"?: (string | null); "zone": string; "sector": string; "address": string; "monthly_fee": string; "hold_active": boolean; "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean };
  "DistrictProfileView": { "organization_id": string; "name": string; "country_code": string; "province": string; "sectors": Array<unknown>; "contact_phone"?: (string | null); "address"?: (string | null); "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean };
  "DriverAssignment": { "expected_version": number; "driver_id": string };
  "DriverCollectionTransition": { "expected_version": number; "status": "in_progress" | "completed" | "delayed"; "actual_kg"?: (number | string | null); "reason"?: string; "proof_file_ids"?: Array<string> };
  "DriverInput": { "full_name": string; "phone": string; "email"?: (string | null); "vehicle_type"?: "truck" | "pickup" | "tricycle" | "handcart"; "vehicle_registration"?: (string | null); "status"?: "available" | "on_route" | "on_break" | "off_duty"; "shifts"?: Array<ApiSchemas["ShiftInput"]> };
  "DriverInputUpdate": { "full_name": string; "phone": string; "email"?: (string | null); "vehicle_type"?: "truck" | "pickup" | "tricycle" | "handcart"; "vehicle_registration"?: (string | null); "status"?: "available" | "on_route" | "on_break" | "off_duty"; "shifts"?: Array<ApiSchemas["ShiftInput"]>; "expected_version": number };
  "DriverInvitationInput": { "email"?: (string | null) };
  "Envelope_CollectionView_": { "data": ApiSchemas["CollectionView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_CollectorDriverView_": { "data": ApiSchemas["CollectorDriverView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_CollectorRouteView_": { "data": ApiSchemas["CollectorRouteView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_CompanyView_": { "data": ApiSchemas["CompanyView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_ComplianceObligationView_": { "data": ApiSchemas["ComplianceObligationView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_ContactMessageView_": { "data": ApiSchemas["ContactMessageView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_DistrictPayerView_": { "data": ApiSchemas["DistrictPayerView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_DistrictProfileView_": { "data": ApiSchemas["DistrictProfileView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_FeedbackCaseView_": { "data": ApiSchemas["FeedbackCaseView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_FileAssetView_": { "data": ApiSchemas["FileAssetView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_InquiryMessageView_": { "data": ApiSchemas["InquiryMessageView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_InvitationView_": { "data": ApiSchemas["InvitationView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_LocationView_": { "data": ApiSchemas["LocationView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_MarketplaceInquiryView_": { "data": ApiSchemas["MarketplaceInquiryView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_MarketplaceListingView_": { "data": ApiSchemas["MarketplaceListingView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_MarketplaceOrderView_": { "data": ApiSchemas["MarketplaceOrderView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_MembershipInvitationView_": { "data": ApiSchemas["MembershipInvitationView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_ModelVersionView_": { "data": ApiSchemas["ModelVersionView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_NotificationView_": { "data": ApiSchemas["NotificationView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_OnboardingCompletion_": { "data": ApiSchemas["OnboardingCompletion"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_OnboardingProgress_": { "data": ApiSchemas["OnboardingProgress"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_OperationalAlertView_": { "data": ApiSchemas["OperationalAlertView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_PaymentView_": { "data": ApiSchemas["PaymentView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_PendingRegistration_": { "data": ApiSchemas["PendingRegistration"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_ReportView_": { "data": ApiSchemas["ReportView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_SavedSellerView_": { "data": ApiSchemas["SavedSellerView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_ServiceAreaView_": { "data": ApiSchemas["ServiceAreaView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_SettingsInput_": { "data": ApiSchemas["SettingsInput-Output"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_Summary_": { "data": ApiSchemas["Summary"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_SupportIncidentView_": { "data": ApiSchemas["SupportIncidentView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_TrainingJobView_": { "data": ApiSchemas["TrainingJobView"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_VerifiedRegistration_": { "data": ApiSchemas["VerifiedRegistration"]; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_CollectionView__": { "data": Array<ApiSchemas["CollectionView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_CollectorDriverView__": { "data": Array<ApiSchemas["CollectorDriverView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_CollectorRouteView__": { "data": Array<ApiSchemas["CollectorRouteView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_ComplianceObligationView__": { "data": Array<ApiSchemas["ComplianceObligationView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_ContactMessageView__": { "data": Array<ApiSchemas["ContactMessageView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_DeviceView__": { "data": Array<ApiSchemas["DeviceView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_DistrictPayerView__": { "data": Array<ApiSchemas["DistrictPayerView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_DistrictProfileView__": { "data": Array<ApiSchemas["DistrictProfileView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_EventAck__": { "data": Array<ApiSchemas["EventAck"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_EventView__": { "data": Array<ApiSchemas["EventView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_FeedbackCaseView__": { "data": Array<ApiSchemas["FeedbackCaseView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_FileAssetView__": { "data": Array<ApiSchemas["FileAssetView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_InquiryMessageView__": { "data": Array<ApiSchemas["InquiryMessageView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_InvitationView__": { "data": Array<ApiSchemas["InvitationView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_LocationView__": { "data": Array<ApiSchemas["LocationView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_MarketplaceInquiryView__": { "data": Array<ApiSchemas["MarketplaceInquiryView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_MarketplaceListingView__": { "data": Array<ApiSchemas["MarketplaceListingView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_MarketplaceOrderView__": { "data": Array<ApiSchemas["MarketplaceOrderView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_MembershipInvitationView__": { "data": Array<ApiSchemas["MembershipInvitationView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_ModelVersionView__": { "data": Array<ApiSchemas["ModelVersionView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_NotificationView__": { "data": Array<ApiSchemas["NotificationView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_OperationalAlertView__": { "data": Array<ApiSchemas["OperationalAlertView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_PaymentView__": { "data": Array<ApiSchemas["PaymentView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_ReportView__": { "data": Array<ApiSchemas["ReportView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_SavedSellerView__": { "data": Array<ApiSchemas["SavedSellerView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_ServiceAreaView__": { "data": Array<ApiSchemas["ServiceAreaView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_SupportIncidentView__": { "data": Array<ApiSchemas["SupportIncidentView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "Envelope_list_TrainingJobView__": { "data": Array<ApiSchemas["TrainingJobView"]>; "meta"?: (Record<string, (string | number | null)> | null) };
  "ErrorContent": { "message": string; "details"?: (Array<ApiSchemas["ErrorDetail"]> | null) };
  "ErrorDetail": { "location": Array<(string | number)>; "message": string; "type": string };
  "ErrorEnvelope": { "error": ApiSchemas["ErrorContent"] };
  "EventAck": { "event_id": string; "id"?: (string | null); "status": "accepted" | "duplicate" | "conflict" | "rejected"; "classification_status"?: (string | null); "error"?: (string | null) };
  "EventBatch": { "events": Array<ApiSchemas["EventInput"]> };
  "EventInput": { "event_id": string; "device_id"?: (string | null); "occurred_at": string; "waste_type": ApiSchemas["WasteType"]; "weight_kg": (number | string); "edge_confidence": (number | string); "fill_level_pct"?: (number | null); "model_version": string; "firmware_version": string };
  "EventView": { "id": string; "event_id": string; "organization_id": string; "device_id": string; "bin_id": string; "occurred_at": string; "received_at": string; "weight_kg": string; "edge_waste_type": ApiSchemas["WasteType"]; "edge_confidence": number; "waste_type": ApiSchemas["WasteType"]; "classification_status": "edge_accepted" | "pending_review" | "needs_review" | "reviewed"; "classification_source": string; "is_simulated": boolean };
  "FeedbackCaseView": { "event_id": string; "requested_by": string; "expected_type": string; "reason": string; "status": string; "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean; "organization_id": string };
  "FeedbackInput": { "event_id": string; "expected_type": ApiSchemas["WasteType"]; "reason": string };
  "FeedbackInputUpdate": { "event_id": string; "expected_type": ApiSchemas["WasteType"]; "reason": string; "expected_version": number };
  "FileAssetView": { "uploaded_by": string; "location_id"?: (string | null); "original_name": string; "content_type": string; "size_bytes": number; "sha256": string; "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean; "organization_id": string };
  "Heartbeat": { "measured_at": string; "fill_level_pct"?: (number | null); "firmware_version": string };
  "HoldInput": { "expected_version": number; "hold_active": boolean; "reason": string };
  "IncidentInput": { "title": string; "severity": "minor" | "major"; "summary": string; "affected_services"?: Array<"api" | "database" | "worker" | "email" | "iot" | "training"> };
  "IncidentInputUpdate": { "title": string; "severity": "minor" | "major"; "summary": string; "affected_services"?: Array<"api" | "database" | "worker" | "email" | "iot" | "training">; "expected_version": number };
  "IncidentUpdate": { "expected_version": number; "status": "investigating" | "identified" | "monitoring" | "resolved"; "message": string };
  "InquiryInput": { "listing_id": string; "quantity_kg": (number | string); "price_per_kg": (number | string); "pickup_date"?: (string | null); "message": string };
  "InquiryMessageView": { "inquiry_id": string; "sender_id": string; "body": string; "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean };
  "InquiryTransition": { "expected_version": number; "status": "confirmed" | "declined" | "withdrawn"; "reason"?: string };
  "IntegrationInput": { "enabled": boolean };
  "InvitationAcceptance": { "full_name": string; "phone": string; "password": string; "terms_accepted": true; "invitation_token": string };
  "InvitationInput": { "email": string };
  "InvitationView": { "id": string; "email": string; "location_id": string; "status": "pending" | "accepted" | "expired" | "revoked"; "expires_at": string; "created_at": string };
  "ListingInput": { "title": string; "description"?: string; "waste_type": ApiSchemas["WasteType"]; "material_subtype"?: string; "grade"?: "clean" | "light" | "mixed"; "contamination_pct"?: number; "packaging"?: string; "quantity_kg": (number | string); "minimum_order_kg"?: (number | string); "price_per_kg": (number | string); "currency"?: "RWF"; "negotiable"?: boolean; "availability"?: "one_off" | "weekly" | "monthly"; "pickup_address": string; "pickup_guidelines"?: string; "media_asset_ids"?: Array<string> };
  "ListingInputUpdate": { "title": string; "description"?: string; "waste_type": ApiSchemas["WasteType"]; "material_subtype"?: string; "grade"?: "clean" | "light" | "mixed"; "contamination_pct"?: number; "packaging"?: string; "quantity_kg": (number | string); "minimum_order_kg"?: (number | string); "price_per_kg": (number | string); "currency"?: "RWF"; "negotiable"?: boolean; "availability"?: "one_off" | "weekly" | "monthly"; "pickup_address": string; "pickup_guidelines"?: string; "media_asset_ids"?: Array<string>; "expected_version": number };
  "ListingTransition": { "expected_version": number; "status": "draft" | "active" | "paused" | "closed" };
  "LocationBinInput": { "label": string };
  "LocationView": { "id": string; "name": string; "country_code": (string | null); "district": (string | null); "sector": (string | null); "address": (string | null); "contact_phone": (string | null) };
  "Login": { "email": string; "password": string };
  "ManualSubmissionInput": { "expected_version": number; "submission_reference": string };
  "MarketplaceInquiryView": { "listing_id": string; "buyer_id": string; "seller_id": string; "quantity_kg": string; "price_per_kg": string; "pickup_date"?: (string | null); "status": string; "last_offer_by": string; "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean };
  "MarketplaceListingView": { "title": string; "description": string; "waste_type": string; "material_subtype": string; "grade": string; "contamination_pct": number; "packaging": string; "quantity_kg": string; "available_kg": string; "minimum_order_kg": string; "price_per_kg": string; "currency": string; "negotiable": boolean; "availability": string; "pickup_address": string; "pickup_guidelines": string; "media_asset_ids": Array<unknown>; "status": string; "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean; "organization_id": string };
  "MarketplaceOrderView": { "inquiry_id": string; "listing_id": string; "buyer_id": string; "seller_id": string; "quantity_kg": string; "price_per_kg": string; "total_amount": string; "currency": string; "pickup_date"?: (string | null); "status": string; "is_simulated": boolean; "rating"?: (number | null); "rating_comment"?: (string | null); "terms": Record<string, unknown>; "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean };
  "MembershipAcceptance": { "full_name": string; "phone": string; "password": string; "terms_accepted": true; "invitation_token": string };
  "MembershipInvitationView": { "email": string; "role": string; "organization_id"?: (string | null); "driver_id"?: (string | null); "invited_by": string; "expires_at": string; "accepted_at"?: (string | null); "revoked_at"?: (string | null); "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean };
  "MessageInput": { "body": string };
  "ModelInput": { "name": string; "artifact_reference": string; "artifact_sha256": string; "metrics"?: ApiSchemas["ReportedModelMetrics"] };
  "ModelInputUpdate": { "name": string; "artifact_reference": string; "artifact_sha256": string; "metrics"?: ApiSchemas["ReportedModelMetrics"]; "expected_version": number };
  "ModelVersionView": { "name": string; "artifact_reference": string; "artifact_sha256": string; "status": string; "metrics": Record<string, unknown>; "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean };
  "NotificationView": { "user_id"?: (string | null); "organization_id"?: (string | null); "title": string; "body": string; "category": string; "href": string; "read_at"?: (string | null); "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean };
  "ObligationInput": { "title": string; "description"?: string; "due_date": string; "status"?: "open" | "met" | "at_risk" | "overdue"; "evidence_reference"?: (string | null) };
  "ObligationInputUpdate": { "title": string; "description"?: string; "due_date": string; "status"?: "open" | "met" | "at_risk" | "overdue"; "evidence_reference"?: (string | null); "expected_version": number };
  "OfferInput": { "quantity_kg": (number | string); "price_per_kg": (number | string); "pickup_date"?: (string | null); "message"?: string; "expected_version": number };
  "OnboardingCompletion": { "company_id": string; "completed_at": string };
  "OnboardingProgress": { "company_id": string; "profile_complete": boolean; "location_count": number; "completed_at": (string | null); "next_step": "completed" | "complete_company_profile" | "add_locations" | "complete_onboarding" };
  "OperationalAlertView": { "source_key": string; "bin_id"?: (string | null); "title": string; "description": string; "severity": string; "status": string; "condition_active": boolean; "acknowledged_by"?: (string | null); "resolved_by"?: (string | null); "resolution_note"?: (string | null); "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean; "organization_id": string };
  "OrganizationInput": { "name": string; "business_type": string; "is_sandbox"?: boolean };
  "OtpVerification": { "otp": string };
  "PasswordChangeInput": { "current_password": string; "new_password": string };
  "PasswordRecoveryInput": { "email": string };
  "PasswordRecoveryVerification": { "registration_id": string; "otp": string; "new_password": string };
  "PayerInput": { "organization_id"?: (string | null); "name": string; "payer_type": "resident" | "business"; "category": "Household" | "Commercial" | "Hospitality" | "Institution"; "phone": string; "email"?: (string | null); "zone": string; "sector": string; "address": string; "monthly_fee": (number | string) };
  "PayerInputUpdate": { "organization_id"?: (string | null); "name": string; "payer_type": "resident" | "business"; "category": "Household" | "Commercial" | "Hospitality" | "Institution"; "phone": string; "email"?: (string | null); "zone": string; "sector": string; "address": string; "monthly_fee": (number | string); "expected_version": number };
  "PayerLink": { "expected_version": number; "payer_id": string };
  "PaymentDecision": { "expected_version": number; "status": "confirmed" | "rejected"; "reason": string };
  "PaymentInput": { "request_id": string; "amount": (number | string); "currency"?: "RWF"; "method": "MoMo" | "Airtel Money" | "Bank Transfer" | "Cash"; "mode": "manual" | "simulated" | "provider"; "reference"?: string; "note"?: string; "period"?: (string | null) };
  "PaymentView": { "actor_id": string; "request_id": string; "payer_id"?: (string | null); "order_id"?: (string | null); "amount": string; "currency": string; "period"?: (string | null); "method": string; "mode": string; "status": string; "reference": string; "note": string; "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean };
  "PendingRegistration": { "registration_id": string; "status": "email_verification_required"; "expires_at": string; "resend_after_seconds": number };
  "PersonalProfileInput": { "full_name": string; "phone": string };
  "RatingInput": { "rating": number; "comment"?: string };
  "ReportInput": { "organization_id"?: (string | null); "report_type": "waste-summary" | "district-payments" | "collections" | "marketplace-sales"; "start_date": string; "end_date": string };
  "ReportView": { "location_id"?: (string | null); "report_type": string; "start_date": string; "end_date": string; "status": string; "submission_reference"?: (string | null); "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean; "organization_id": string };
  "ReportedModelMetrics": { "accuracy"?: (number | null); "precision"?: (number | null); "recall"?: (number | null); "f1"?: (number | null); "latency_ms"?: (number | null) };
  "ReviewInput": { "waste_type": ApiSchemas["WasteType"]; "reason": string };
  "Revision": { "expected_version": number };
  "RouteInput": { "name": string; "driver_id"?: (string | null); "district_id": string; "sector": string; "notes"?: string; "stops"?: Array<ApiSchemas["RouteStopInput"]> };
  "RouteInputUpdate": { "name": string; "driver_id"?: (string | null); "district_id": string; "sector": string; "notes"?: string; "stops"?: Array<ApiSchemas["RouteStopInput"]>; "expected_version": number };
  "RouteStopInput": { "location_id": string; "latitude": (number | string); "longitude": (number | string) };
  "SandboxDecision": { "is_sandbox": boolean; "reason": string };
  "SavedSellerInput": { "seller_id": string };
  "SavedSellerInputUpdate": { "seller_id": string; "expected_version": number };
  "SavedSellerView": { "seller_id": string; "seller_name": string; "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean; "organization_id": string };
  "ServiceAreaView": { "district_id": string; "collector_id"?: (string | null); "name": string; "sector": string; "address": string; "latitude"?: (string | null); "longitude"?: (string | null); "boundary": Array<unknown>; "is_active": boolean; "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean };
  "SettingsInput-Input": { "email_notifications"?: boolean; "low_fill_threshold"?: number; "high_fill_threshold"?: number; "monthly_waste_target_kg"?: (number | string | null); "accepted_materials"?: Array<ApiSchemas["WasteType"]>; "marketplace_description"?: string; "evidence_asset_id"?: (string | null) };
  "SettingsInput-Output": { "email_notifications"?: boolean; "low_fill_threshold"?: number; "high_fill_threshold"?: number; "monthly_waste_target_kg"?: (string | null); "accepted_materials"?: Array<ApiSchemas["WasteType"]>; "marketplace_description"?: string; "evidence_asset_id"?: (string | null) };
  "ShiftInput": { "day": string; "shift": "morning" | "afternoon" | "off" };
  "StaffInvitationInput": { "email": string; "role": "org_manager" | "org_viewer" };
  "Summary": { "organization_id": string; "start": string; "end": string; "event_count": number; "total_weight_kg": string; "include_simulated": boolean; "breakdown": Array<ApiSchemas["Breakdown"]>; "notice": string };
  "SupportIncidentView": { "title": string; "severity": string; "status": string; "summary": string; "affected_services": Array<unknown>; "updates": Array<unknown>; "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean };
  "TokenResponse": { "access_token": string; "token_type": "bearer"; "expires_in": number };
  "TrainingInput": { "model_id"?: (string | null); "dataset_reference": string };
  "TrainingJobView": { "requested_by": string; "model_id"?: (string | null); "status": string; "dataset_reference": string; "message": string; "id": string; "created_at": string; "updated_at": string; "version": number; "is_archived": boolean };
  "UserStatusInput": { "is_active": boolean; "reason": string };
  "VerifiedRegistration": { "user_id": string; "company_id": (string | null); "role": "company_admin" | "branch_admin" | "collector_admin" | "collector_driver" | "buyer_admin" | "district_admin" | "developer_admin" | "org_manager" | "org_viewer"; "location_id": (string | null); "email_verified": true; "next_step": "sign_in" };
  "WasteType": "plastic" | "organic" | "paper" | "metal" | "glass" | "ewaste" | "hazardous" | "unknown";
  "wastrica__modules__identity__signup_schemas__LocationInput": { "country_code": string; "district": string; "sector": string; "address": string; "contact_phone": string; "name": string };
  "wastrica__modules__organizations__routes__LocationInput": { "name": string };
};
export const formSchemas = {
  "AccountInvitationInput": {
    "properties": {
      "email": {
        "type": "string",
        "format": "email",
        "title": "Email"
      },
      "role": {
        "type": "string",
        "enum": [
          "district_admin",
          "developer_admin"
        ],
        "title": "Role"
      },
      "organization_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Organization Id"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "email",
      "role"
    ],
    "title": "AccountInvitationInput"
  },
  "AlertDecision": {
    "properties": {
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      },
      "status": {
        "type": "string",
        "enum": [
          "acknowledged",
          "resolved"
        ],
        "title": "Status"
      },
      "reason": {
        "type": "string",
        "maxLength": 1000,
        "minLength": 3,
        "title": "Reason"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "expected_version",
      "status",
      "reason"
    ],
    "title": "AlertDecision"
  },
  "AreaInput": {
    "properties": {
      "district_id": {
        "type": "string",
        "format": "uuid",
        "title": "District Id"
      },
      "collector_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Collector Id"
      },
      "name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Name"
      },
      "sector": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Sector"
      },
      "address": {
        "type": "string",
        "maxLength": 500,
        "minLength": 5,
        "title": "Address"
      },
      "latitude": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 90.0,
            "minimum": -90.0
          },
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Latitude"
      },
      "longitude": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 180.0,
            "minimum": -180.0
          },
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Longitude"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "district_id",
      "name",
      "sector",
      "address"
    ],
    "title": "AreaInput"
  },
  "AreaInputUpdate": {
    "properties": {
      "district_id": {
        "type": "string",
        "format": "uuid",
        "title": "District Id"
      },
      "collector_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Collector Id"
      },
      "name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Name"
      },
      "sector": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Sector"
      },
      "address": {
        "type": "string",
        "maxLength": 500,
        "minLength": 5,
        "title": "Address"
      },
      "latitude": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 90.0,
            "minimum": -90.0
          },
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Latitude"
      },
      "longitude": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 180.0,
            "minimum": -180.0
          },
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Longitude"
      },
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "district_id",
      "name",
      "sector",
      "address",
      "expected_version"
    ],
    "title": "AreaInputUpdate"
  },
  "BinInput": {
    "properties": {
      "location_id": {
        "type": "string",
        "format": "uuid",
        "title": "Location Id"
      },
      "label": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Label"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "location_id",
      "label"
    ],
    "title": "BinInput"
  },
  "Body_upload_v1_files_post": {
    "properties": {
      "file": {
        "type": "string",
        "contentMediaType": "application/octet-stream",
        "title": "File"
      }
    },
    "type": "object",
    "required": [
      "file"
    ],
    "title": "Body_upload_v1_files_post"
  },
  "Breakdown": {
    "properties": {
      "waste_type": {
        "$ref": "#/components/schemas/WasteType"
      },
      "event_count": {
        "type": "integer",
        "title": "Event Count"
      },
      "weight_kg": {
        "type": "string",
        "title": "Weight Kg"
      }
    },
    "type": "object",
    "required": [
      "waste_type",
      "event_count",
      "weight_kg"
    ],
    "title": "Breakdown"
  },
  "BusinessVerification": {
    "properties": {
      "status": {
        "type": "string",
        "enum": [
          "pending",
          "verified",
          "rejected"
        ],
        "title": "Status"
      },
      "reason": {
        "type": "string",
        "maxLength": 1000,
        "minLength": 3,
        "title": "Reason"
      },
      "authorized_waste_types": {
        "items": {
          "$ref": "#/components/schemas/WasteType"
        },
        "type": "array",
        "maxItems": 8,
        "title": "Authorized Waste Types"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "status",
      "reason"
    ],
    "title": "BusinessVerification"
  },
  "CollectionInput": {
    "properties": {
      "source_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Source Id"
      },
      "district_id": {
        "type": "string",
        "format": "uuid",
        "title": "District Id"
      },
      "area_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Area Id"
      },
      "driver_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Driver Id"
      },
      "route_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Route Id"
      },
      "location_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Location Id"
      },
      "scheduled_date": {
        "type": "string",
        "format": "date",
        "title": "Scheduled Date"
      },
      "window_start": {
        "type": "string",
        "pattern": "^(?:[01]\\d|2[0-3]):[0-5]\\d$",
        "title": "Window Start"
      },
      "window_end": {
        "type": "string",
        "pattern": "^(?:[01]\\d|2[0-3]):[0-5]\\d$",
        "title": "Window End"
      },
      "address": {
        "type": "string",
        "maxLength": 500,
        "minLength": 5,
        "title": "Address"
      },
      "sector": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Sector"
      },
      "waste_types": {
        "items": {
          "$ref": "#/components/schemas/WasteType"
        },
        "type": "array",
        "maxItems": 8,
        "minItems": 1,
        "title": "Waste Types"
      },
      "estimated_kg": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 1000000.0,
            "exclusiveMinimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Estimated Kg"
      },
      "priority": {
        "type": "string",
        "enum": [
          "normal",
          "high"
        ],
        "title": "Priority",
        "default": "normal"
      },
      "notes": {
        "type": "string",
        "maxLength": 1000,
        "title": "Notes",
        "default": ""
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "district_id",
      "scheduled_date",
      "window_start",
      "window_end",
      "address",
      "sector",
      "waste_types",
      "estimated_kg"
    ],
    "title": "CollectionInput"
  },
  "CollectionInputUpdate": {
    "properties": {
      "source_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Source Id"
      },
      "district_id": {
        "type": "string",
        "format": "uuid",
        "title": "District Id"
      },
      "area_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Area Id"
      },
      "driver_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Driver Id"
      },
      "route_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Route Id"
      },
      "location_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Location Id"
      },
      "scheduled_date": {
        "type": "string",
        "format": "date",
        "title": "Scheduled Date"
      },
      "window_start": {
        "type": "string",
        "pattern": "^(?:[01]\\d|2[0-3]):[0-5]\\d$",
        "title": "Window Start"
      },
      "window_end": {
        "type": "string",
        "pattern": "^(?:[01]\\d|2[0-3]):[0-5]\\d$",
        "title": "Window End"
      },
      "address": {
        "type": "string",
        "maxLength": 500,
        "minLength": 5,
        "title": "Address"
      },
      "sector": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Sector"
      },
      "waste_types": {
        "items": {
          "$ref": "#/components/schemas/WasteType"
        },
        "type": "array",
        "maxItems": 8,
        "minItems": 1,
        "title": "Waste Types"
      },
      "estimated_kg": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 1000000.0,
            "exclusiveMinimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Estimated Kg"
      },
      "priority": {
        "type": "string",
        "enum": [
          "normal",
          "high"
        ],
        "title": "Priority",
        "default": "normal"
      },
      "notes": {
        "type": "string",
        "maxLength": 1000,
        "title": "Notes",
        "default": ""
      },
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "district_id",
      "scheduled_date",
      "window_start",
      "window_end",
      "address",
      "sector",
      "waste_types",
      "estimated_kg",
      "expected_version"
    ],
    "title": "CollectionInputUpdate"
  },
  "CollectionTransition": {
    "properties": {
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      },
      "status": {
        "type": "string",
        "enum": [
          "pending",
          "in_progress",
          "completed",
          "delayed",
          "cancelled"
        ],
        "title": "Status"
      },
      "actual_kg": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 1000000.0,
            "minimum": 0.0
          },
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Actual Kg"
      },
      "reason": {
        "type": "string",
        "maxLength": 1000,
        "title": "Reason",
        "default": ""
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "expected_version",
      "status"
    ],
    "title": "CollectionTransition"
  },
  "CollectionView": {
    "properties": {
      "collector_id": {
        "type": "string",
        "format": "uuid",
        "title": "Collector Id"
      },
      "source_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Source Id"
      },
      "district_id": {
        "type": "string",
        "format": "uuid",
        "title": "District Id"
      },
      "area_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Area Id"
      },
      "driver_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Driver Id"
      },
      "route_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Route Id"
      },
      "payer_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Payer Id"
      },
      "location_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Location Id"
      },
      "scheduled_date": {
        "type": "string",
        "format": "date",
        "title": "Scheduled Date"
      },
      "window_start": {
        "type": "string",
        "title": "Window Start"
      },
      "window_end": {
        "type": "string",
        "title": "Window End"
      },
      "address": {
        "type": "string",
        "title": "Address"
      },
      "sector": {
        "type": "string",
        "title": "Sector"
      },
      "waste_types": {
        "items": {},
        "type": "array",
        "title": "Waste Types"
      },
      "estimated_kg": {
        "type": "string",
        "title": "Estimated Kg"
      },
      "actual_kg": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Actual Kg"
      },
      "status": {
        "type": "string",
        "title": "Status"
      },
      "priority": {
        "type": "string",
        "title": "Priority"
      },
      "notes": {
        "type": "string",
        "title": "Notes"
      },
      "completed_at": {
        "anyOf": [
          {
            "type": "string",
            "format": "date-time"
          },
          {
            "type": "null"
          }
        ],
        "title": "Completed At"
      },
      "started_at": {
        "anyOf": [
          {
            "type": "string",
            "format": "date-time"
          },
          {
            "type": "null"
          }
        ],
        "title": "Started At"
      },
      "proof_file_ids": {
        "items": {},
        "type": "array",
        "title": "Proof File Ids"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      }
    },
    "type": "object",
    "required": [
      "collector_id",
      "district_id",
      "scheduled_date",
      "window_start",
      "window_end",
      "address",
      "sector",
      "waste_types",
      "estimated_kg",
      "status",
      "priority",
      "notes",
      "proof_file_ids",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived"
    ],
    "title": "CollectionView"
  },
  "CollectorDriverView": {
    "properties": {
      "full_name": {
        "type": "string",
        "title": "Full Name"
      },
      "phone": {
        "type": "string",
        "title": "Phone"
      },
      "email": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Email"
      },
      "vehicle_type": {
        "type": "string",
        "title": "Vehicle Type"
      },
      "vehicle_registration": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Vehicle Registration"
      },
      "status": {
        "type": "string",
        "title": "Status"
      },
      "shifts": {
        "items": {},
        "type": "array",
        "title": "Shifts"
      },
      "user_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "User Id"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      },
      "organization_id": {
        "type": "string",
        "format": "uuid",
        "title": "Organization Id"
      }
    },
    "type": "object",
    "required": [
      "full_name",
      "phone",
      "vehicle_type",
      "status",
      "shifts",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived",
      "organization_id"
    ],
    "title": "CollectorDriverView"
  },
  "CollectorRouteView": {
    "properties": {
      "name": {
        "type": "string",
        "title": "Name"
      },
      "driver_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Driver Id"
      },
      "district_id": {
        "type": "string",
        "format": "uuid",
        "title": "District Id"
      },
      "sector": {
        "type": "string",
        "title": "Sector"
      },
      "notes": {
        "type": "string",
        "title": "Notes"
      },
      "stops": {
        "items": {},
        "type": "array",
        "title": "Stops"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      },
      "organization_id": {
        "type": "string",
        "format": "uuid",
        "title": "Organization Id"
      }
    },
    "type": "object",
    "required": [
      "name",
      "district_id",
      "sector",
      "notes",
      "stops",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived",
      "organization_id"
    ],
    "title": "CollectorRouteView"
  },
  "CompanyProfile": {
    "properties": {
      "country_code": {
        "type": "string",
        "pattern": "^[A-Z]{2}$",
        "title": "Country Code",
        "description": "ISO 3166-1 alpha-2, e.g. RW"
      },
      "district": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "District"
      },
      "sector": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Sector"
      },
      "address": {
        "type": "string",
        "maxLength": 500,
        "minLength": 5,
        "title": "Address"
      },
      "contact_phone": {
        "type": "string",
        "pattern": "^\\+[1-9]\\d{7,14}$",
        "title": "Contact Phone",
        "description": "International phone, e.g. +250788123456"
      },
      "name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Name",
        "description": "Company trading/display name"
      },
      "legal_name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Legal Name"
      },
      "registration_number": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Registration Number",
        "description": "Company registration number or TIN; unique within its country"
      },
      "business_type": {
        "type": "string",
        "enum": [
          "hotel",
          "hospital",
          "factory",
          "supermarket",
          "office",
          "other"
        ],
        "title": "Business Type"
      },
      "contact_email": {
        "type": "string",
        "format": "email",
        "title": "Contact Email"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "country_code",
      "district",
      "sector",
      "address",
      "contact_phone",
      "name",
      "legal_name",
      "registration_number",
      "business_type",
      "contact_email"
    ],
    "title": "CompanyProfile"
  },
  "CompanyRegistration": {
    "properties": {
      "full_name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Full Name"
      },
      "phone": {
        "type": "string",
        "pattern": "^\\+[1-9]\\d{7,14}$",
        "title": "Phone"
      },
      "password": {
        "type": "string",
        "maxLength": 72,
        "minLength": 12,
        "format": "password",
        "title": "Password",
        "writeOnly": true
      },
      "terms_accepted": {
        "type": "boolean",
        "const": true,
        "title": "Terms Accepted"
      },
      "account_type": {
        "type": "string",
        "enum": [
          "generator",
          "collector",
          "buyer"
        ],
        "title": "Account Type",
        "default": "generator"
      },
      "email": {
        "type": "string",
        "format": "email",
        "title": "Email",
        "description": "Company administrator's email; receives signup OTP"
      },
      "company": {
        "$ref": "#/components/schemas/CompanyProfile"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "full_name",
      "phone",
      "password",
      "terms_accepted",
      "email",
      "company"
    ],
    "title": "CompanyRegistration"
  },
  "CompanyView": {
    "properties": {
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "name": {
        "type": "string",
        "title": "Name"
      },
      "business_type": {
        "type": "string",
        "title": "Business Type"
      },
      "legal_name": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Legal Name"
      },
      "registration_number": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Registration Number"
      },
      "contact_email": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Contact Email"
      },
      "contact_phone": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Contact Phone"
      },
      "country_code": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Country Code"
      },
      "district": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "District"
      },
      "sector": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Sector"
      },
      "address": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Address"
      },
      "is_sandbox": {
        "type": "boolean",
        "title": "Is Sandbox"
      },
      "onboarding_completed_at": {
        "anyOf": [
          {
            "type": "string",
            "format": "date-time"
          },
          {
            "type": "null"
          }
        ],
        "title": "Onboarding Completed At"
      }
    },
    "type": "object",
    "required": [
      "id",
      "name",
      "business_type",
      "legal_name",
      "registration_number",
      "contact_email",
      "contact_phone",
      "country_code",
      "district",
      "sector",
      "address",
      "is_sandbox",
      "onboarding_completed_at"
    ],
    "title": "CompanyView"
  },
  "ComplianceObligationView": {
    "properties": {
      "title": {
        "type": "string",
        "title": "Title"
      },
      "description": {
        "type": "string",
        "title": "Description"
      },
      "due_date": {
        "type": "string",
        "format": "date",
        "title": "Due Date"
      },
      "status": {
        "type": "string",
        "title": "Status"
      },
      "evidence_reference": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Evidence Reference"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      },
      "organization_id": {
        "type": "string",
        "format": "uuid",
        "title": "Organization Id"
      }
    },
    "type": "object",
    "required": [
      "title",
      "description",
      "due_date",
      "status",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived",
      "organization_id"
    ],
    "title": "ComplianceObligationView"
  },
  "ContactInput": {
    "properties": {
      "full_name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Full Name"
      },
      "email": {
        "type": "string",
        "format": "email",
        "title": "Email"
      },
      "subject": {
        "type": "string",
        "maxLength": 255,
        "minLength": 3,
        "title": "Subject"
      },
      "message": {
        "type": "string",
        "maxLength": 3000,
        "minLength": 10,
        "title": "Message"
      },
      "website": {
        "anyOf": [
          {
            "type": "string",
            "maxLength": 500,
            "minLength": 1,
            "format": "uri"
          },
          {
            "type": "null"
          }
        ],
        "title": "Website"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "full_name",
      "email",
      "subject",
      "message"
    ],
    "title": "ContactInput"
  },
  "ContactMessageView": {
    "properties": {
      "full_name": {
        "type": "string",
        "title": "Full Name"
      },
      "email": {
        "type": "string",
        "title": "Email"
      },
      "website": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Website"
      },
      "subject": {
        "type": "string",
        "title": "Subject"
      },
      "message": {
        "type": "string",
        "title": "Message"
      },
      "status": {
        "type": "string",
        "title": "Status"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      }
    },
    "type": "object",
    "required": [
      "full_name",
      "email",
      "subject",
      "message",
      "status",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived"
    ],
    "title": "ContactMessageView"
  },
  "DeviceInput": {
    "properties": {
      "bin_id": {
        "type": "string",
        "format": "uuid",
        "title": "Bin Id"
      },
      "serial_number": {
        "type": "string",
        "maxLength": 120,
        "minLength": 3,
        "title": "Serial Number"
      },
      "is_simulated": {
        "type": "boolean",
        "title": "Is Simulated",
        "default": false
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "bin_id",
      "serial_number"
    ],
    "title": "DeviceInput"
  },
  "DeviceLogin": {
    "properties": {
      "device_id": {
        "type": "string",
        "format": "uuid",
        "title": "Device Id"
      },
      "provisioning_key": {
        "type": "string",
        "maxLength": 200,
        "minLength": 32,
        "format": "password",
        "title": "Provisioning Key",
        "writeOnly": true
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "device_id",
      "provisioning_key"
    ],
    "title": "DeviceLogin"
  },
  "DeviceView": {
    "properties": {
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "bin_id": {
        "type": "string",
        "format": "uuid",
        "title": "Bin Id"
      },
      "serial_number": {
        "type": "string",
        "title": "Serial Number"
      },
      "is_simulated": {
        "type": "boolean",
        "title": "Is Simulated"
      },
      "is_active": {
        "type": "boolean",
        "title": "Is Active"
      },
      "last_seen_at": {
        "anyOf": [
          {
            "type": "string",
            "format": "date-time"
          },
          {
            "type": "null"
          }
        ],
        "title": "Last Seen At"
      },
      "status": {
        "type": "string",
        "enum": [
          "online",
          "offline"
        ],
        "title": "Status"
      }
    },
    "type": "object",
    "required": [
      "id",
      "bin_id",
      "serial_number",
      "is_simulated",
      "is_active",
      "last_seen_at",
      "status"
    ],
    "title": "DeviceView"
  },
  "DistrictInput": {
    "properties": {
      "name": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Name"
      },
      "country_code": {
        "type": "string",
        "pattern": "^[A-Z]{2}$",
        "title": "Country Code",
        "default": "RW"
      },
      "province": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Province"
      },
      "sectors": {
        "items": {
          "type": "string",
          "maxLength": 100,
          "minLength": 2
        },
        "type": "array",
        "maxItems": 100,
        "title": "Sectors"
      },
      "contact_phone": {
        "anyOf": [
          {
            "type": "string",
            "pattern": "^\\+[1-9]\\d{7,14}$"
          },
          {
            "type": "null"
          }
        ],
        "title": "Contact Phone"
      },
      "address": {
        "anyOf": [
          {
            "type": "string",
            "maxLength": 500,
            "minLength": 5
          },
          {
            "type": "null"
          }
        ],
        "title": "Address"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "name",
      "province"
    ],
    "title": "DistrictInput"
  },
  "DistrictInputUpdate": {
    "properties": {
      "name": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Name"
      },
      "country_code": {
        "type": "string",
        "pattern": "^[A-Z]{2}$",
        "title": "Country Code",
        "default": "RW"
      },
      "province": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Province"
      },
      "sectors": {
        "items": {
          "type": "string",
          "maxLength": 100,
          "minLength": 2
        },
        "type": "array",
        "maxItems": 100,
        "title": "Sectors"
      },
      "contact_phone": {
        "anyOf": [
          {
            "type": "string",
            "pattern": "^\\+[1-9]\\d{7,14}$"
          },
          {
            "type": "null"
          }
        ],
        "title": "Contact Phone"
      },
      "address": {
        "anyOf": [
          {
            "type": "string",
            "maxLength": 500,
            "minLength": 5
          },
          {
            "type": "null"
          }
        ],
        "title": "Address"
      },
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "name",
      "province",
      "expected_version"
    ],
    "title": "DistrictInputUpdate"
  },
  "DistrictPayerView": {
    "properties": {
      "district_id": {
        "type": "string",
        "format": "uuid",
        "title": "District Id"
      },
      "organization_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Organization Id"
      },
      "name": {
        "type": "string",
        "title": "Name"
      },
      "payer_type": {
        "type": "string",
        "title": "Payer Type"
      },
      "category": {
        "type": "string",
        "title": "Category"
      },
      "phone": {
        "type": "string",
        "title": "Phone"
      },
      "email": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Email"
      },
      "zone": {
        "type": "string",
        "title": "Zone"
      },
      "sector": {
        "type": "string",
        "title": "Sector"
      },
      "address": {
        "type": "string",
        "title": "Address"
      },
      "monthly_fee": {
        "type": "string",
        "title": "Monthly Fee"
      },
      "hold_active": {
        "type": "boolean",
        "title": "Hold Active"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      }
    },
    "type": "object",
    "required": [
      "district_id",
      "name",
      "payer_type",
      "category",
      "phone",
      "zone",
      "sector",
      "address",
      "monthly_fee",
      "hold_active",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived"
    ],
    "title": "DistrictPayerView"
  },
  "DistrictProfileView": {
    "properties": {
      "organization_id": {
        "type": "string",
        "format": "uuid",
        "title": "Organization Id"
      },
      "name": {
        "type": "string",
        "title": "Name"
      },
      "country_code": {
        "type": "string",
        "title": "Country Code"
      },
      "province": {
        "type": "string",
        "title": "Province"
      },
      "sectors": {
        "items": {},
        "type": "array",
        "title": "Sectors"
      },
      "contact_phone": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Contact Phone"
      },
      "address": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Address"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      }
    },
    "type": "object",
    "required": [
      "organization_id",
      "name",
      "country_code",
      "province",
      "sectors",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived"
    ],
    "title": "DistrictProfileView"
  },
  "DriverAssignment": {
    "properties": {
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      },
      "driver_id": {
        "type": "string",
        "format": "uuid",
        "title": "Driver Id"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "expected_version",
      "driver_id"
    ],
    "title": "DriverAssignment"
  },
  "DriverCollectionTransition": {
    "properties": {
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      },
      "status": {
        "type": "string",
        "enum": [
          "in_progress",
          "completed",
          "delayed"
        ],
        "title": "Status"
      },
      "actual_kg": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 1000000.0,
            "minimum": 0.0
          },
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Actual Kg"
      },
      "reason": {
        "type": "string",
        "maxLength": 1000,
        "title": "Reason",
        "default": ""
      },
      "proof_file_ids": {
        "items": {
          "type": "string",
          "format": "uuid"
        },
        "type": "array",
        "maxItems": 5,
        "title": "Proof File Ids"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "expected_version",
      "status"
    ],
    "title": "DriverCollectionTransition",
    "description": "What an assigned driver may report from the field; cancelling stays with the manager."
  },
  "DriverInput": {
    "properties": {
      "full_name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Full Name"
      },
      "phone": {
        "type": "string",
        "pattern": "^\\+[1-9]\\d{7,14}$",
        "title": "Phone"
      },
      "email": {
        "anyOf": [
          {
            "type": "string",
            "format": "email"
          },
          {
            "type": "null"
          }
        ],
        "title": "Email"
      },
      "vehicle_type": {
        "type": "string",
        "enum": [
          "truck",
          "pickup",
          "tricycle",
          "handcart"
        ],
        "title": "Vehicle Type",
        "default": "truck"
      },
      "vehicle_registration": {
        "anyOf": [
          {
            "type": "string",
            "maxLength": 80,
            "minLength": 2
          },
          {
            "type": "null"
          }
        ],
        "title": "Vehicle Registration"
      },
      "status": {
        "type": "string",
        "enum": [
          "available",
          "on_route",
          "on_break",
          "off_duty"
        ],
        "title": "Status",
        "default": "available"
      },
      "shifts": {
        "items": {
          "$ref": "#/components/schemas/ShiftInput"
        },
        "type": "array",
        "maxItems": 31,
        "title": "Shifts"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "full_name",
      "phone"
    ],
    "title": "DriverInput"
  },
  "DriverInputUpdate": {
    "properties": {
      "full_name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Full Name"
      },
      "phone": {
        "type": "string",
        "pattern": "^\\+[1-9]\\d{7,14}$",
        "title": "Phone"
      },
      "email": {
        "anyOf": [
          {
            "type": "string",
            "format": "email"
          },
          {
            "type": "null"
          }
        ],
        "title": "Email"
      },
      "vehicle_type": {
        "type": "string",
        "enum": [
          "truck",
          "pickup",
          "tricycle",
          "handcart"
        ],
        "title": "Vehicle Type",
        "default": "truck"
      },
      "vehicle_registration": {
        "anyOf": [
          {
            "type": "string",
            "maxLength": 80,
            "minLength": 2
          },
          {
            "type": "null"
          }
        ],
        "title": "Vehicle Registration"
      },
      "status": {
        "type": "string",
        "enum": [
          "available",
          "on_route",
          "on_break",
          "off_duty"
        ],
        "title": "Status",
        "default": "available"
      },
      "shifts": {
        "items": {
          "$ref": "#/components/schemas/ShiftInput"
        },
        "type": "array",
        "maxItems": 31,
        "title": "Shifts"
      },
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "full_name",
      "phone",
      "expected_version"
    ],
    "title": "DriverInputUpdate"
  },
  "DriverInvitationInput": {
    "properties": {
      "email": {
        "anyOf": [
          {
            "type": "string",
            "format": "email"
          },
          {
            "type": "null"
          }
        ],
        "title": "Email"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "title": "DriverInvitationInput"
  },
  "Envelope_CollectionView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/CollectionView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[CollectionView]"
  },
  "Envelope_CollectorDriverView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/CollectorDriverView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[CollectorDriverView]"
  },
  "Envelope_CollectorRouteView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/CollectorRouteView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[CollectorRouteView]"
  },
  "Envelope_CompanyView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/CompanyView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[CompanyView]"
  },
  "Envelope_ComplianceObligationView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/ComplianceObligationView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[ComplianceObligationView]"
  },
  "Envelope_ContactMessageView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/ContactMessageView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[ContactMessageView]"
  },
  "Envelope_DistrictPayerView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/DistrictPayerView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[DistrictPayerView]"
  },
  "Envelope_DistrictProfileView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/DistrictProfileView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[DistrictProfileView]"
  },
  "Envelope_FeedbackCaseView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/FeedbackCaseView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[FeedbackCaseView]"
  },
  "Envelope_FileAssetView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/FileAssetView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[FileAssetView]"
  },
  "Envelope_InquiryMessageView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/InquiryMessageView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[InquiryMessageView]"
  },
  "Envelope_InvitationView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/InvitationView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[InvitationView]"
  },
  "Envelope_LocationView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/LocationView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[LocationView]"
  },
  "Envelope_MarketplaceInquiryView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/MarketplaceInquiryView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[MarketplaceInquiryView]"
  },
  "Envelope_MarketplaceListingView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/MarketplaceListingView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[MarketplaceListingView]"
  },
  "Envelope_MarketplaceOrderView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/MarketplaceOrderView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[MarketplaceOrderView]"
  },
  "Envelope_MembershipInvitationView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/MembershipInvitationView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[MembershipInvitationView]"
  },
  "Envelope_ModelVersionView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/ModelVersionView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[ModelVersionView]"
  },
  "Envelope_NotificationView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/NotificationView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[NotificationView]"
  },
  "Envelope_OnboardingCompletion_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/OnboardingCompletion"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[OnboardingCompletion]"
  },
  "Envelope_OnboardingProgress_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/OnboardingProgress"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[OnboardingProgress]"
  },
  "Envelope_OperationalAlertView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/OperationalAlertView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[OperationalAlertView]"
  },
  "Envelope_PaymentView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/PaymentView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[PaymentView]"
  },
  "Envelope_PendingRegistration_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/PendingRegistration"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[PendingRegistration]"
  },
  "Envelope_ReportView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/ReportView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[ReportView]"
  },
  "Envelope_SavedSellerView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/SavedSellerView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[SavedSellerView]"
  },
  "Envelope_ServiceAreaView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/ServiceAreaView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[ServiceAreaView]"
  },
  "Envelope_SettingsInput_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/SettingsInput-Output"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[SettingsInput]"
  },
  "Envelope_Summary_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/Summary"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[Summary]"
  },
  "Envelope_SupportIncidentView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/SupportIncidentView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[SupportIncidentView]"
  },
  "Envelope_TrainingJobView_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/TrainingJobView"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[TrainingJobView]"
  },
  "Envelope_VerifiedRegistration_": {
    "properties": {
      "data": {
        "$ref": "#/components/schemas/VerifiedRegistration"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[VerifiedRegistration]"
  },
  "Envelope_list_CollectionView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/CollectionView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[CollectionView]]"
  },
  "Envelope_list_CollectorDriverView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/CollectorDriverView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[CollectorDriverView]]"
  },
  "Envelope_list_CollectorRouteView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/CollectorRouteView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[CollectorRouteView]]"
  },
  "Envelope_list_ComplianceObligationView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/ComplianceObligationView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[ComplianceObligationView]]"
  },
  "Envelope_list_ContactMessageView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/ContactMessageView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[ContactMessageView]]"
  },
  "Envelope_list_DeviceView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/DeviceView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[DeviceView]]"
  },
  "Envelope_list_DistrictPayerView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/DistrictPayerView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[DistrictPayerView]]"
  },
  "Envelope_list_DistrictProfileView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/DistrictProfileView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[DistrictProfileView]]"
  },
  "Envelope_list_EventAck__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/EventAck"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[EventAck]]"
  },
  "Envelope_list_EventView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/EventView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[EventView]]"
  },
  "Envelope_list_FeedbackCaseView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/FeedbackCaseView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[FeedbackCaseView]]"
  },
  "Envelope_list_FileAssetView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/FileAssetView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[FileAssetView]]"
  },
  "Envelope_list_InquiryMessageView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/InquiryMessageView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[InquiryMessageView]]"
  },
  "Envelope_list_InvitationView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/InvitationView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[InvitationView]]"
  },
  "Envelope_list_LocationView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/LocationView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[LocationView]]"
  },
  "Envelope_list_MarketplaceInquiryView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/MarketplaceInquiryView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[MarketplaceInquiryView]]"
  },
  "Envelope_list_MarketplaceListingView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/MarketplaceListingView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[MarketplaceListingView]]"
  },
  "Envelope_list_MarketplaceOrderView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/MarketplaceOrderView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[MarketplaceOrderView]]"
  },
  "Envelope_list_MembershipInvitationView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/MembershipInvitationView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[MembershipInvitationView]]"
  },
  "Envelope_list_ModelVersionView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/ModelVersionView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[ModelVersionView]]"
  },
  "Envelope_list_NotificationView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/NotificationView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[NotificationView]]"
  },
  "Envelope_list_OperationalAlertView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/OperationalAlertView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[OperationalAlertView]]"
  },
  "Envelope_list_PaymentView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/PaymentView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[PaymentView]]"
  },
  "Envelope_list_ReportView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/ReportView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[ReportView]]"
  },
  "Envelope_list_SavedSellerView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/SavedSellerView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[SavedSellerView]]"
  },
  "Envelope_list_ServiceAreaView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/ServiceAreaView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[ServiceAreaView]]"
  },
  "Envelope_list_SupportIncidentView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/SupportIncidentView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[SupportIncidentView]]"
  },
  "Envelope_list_TrainingJobView__": {
    "properties": {
      "data": {
        "items": {
          "$ref": "#/components/schemas/TrainingJobView"
        },
        "type": "array",
        "title": "Data"
      },
      "meta": {
        "anyOf": [
          {
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                },
                {
                  "type": "null"
                }
              ]
            },
            "type": "object"
          },
          {
            "type": "null"
          }
        ],
        "title": "Meta"
      }
    },
    "type": "object",
    "required": [
      "data"
    ],
    "title": "Envelope[list[TrainingJobView]]"
  },
  "ErrorContent": {
    "properties": {
      "message": {
        "type": "string",
        "title": "Message"
      },
      "details": {
        "anyOf": [
          {
            "items": {
              "$ref": "#/components/schemas/ErrorDetail"
            },
            "type": "array"
          },
          {
            "type": "null"
          }
        ],
        "title": "Details"
      }
    },
    "type": "object",
    "required": [
      "message"
    ],
    "title": "ErrorContent"
  },
  "ErrorDetail": {
    "properties": {
      "location": {
        "items": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "integer"
            }
          ]
        },
        "type": "array",
        "title": "Location"
      },
      "message": {
        "type": "string",
        "title": "Message"
      },
      "type": {
        "type": "string",
        "title": "Type"
      }
    },
    "type": "object",
    "required": [
      "location",
      "message",
      "type"
    ],
    "title": "ErrorDetail"
  },
  "ErrorEnvelope": {
    "properties": {
      "error": {
        "$ref": "#/components/schemas/ErrorContent"
      }
    },
    "type": "object",
    "required": [
      "error"
    ],
    "title": "ErrorEnvelope"
  },
  "EventAck": {
    "properties": {
      "event_id": {
        "type": "string",
        "format": "uuid",
        "title": "Event Id"
      },
      "id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Id"
      },
      "status": {
        "type": "string",
        "enum": [
          "accepted",
          "duplicate",
          "conflict",
          "rejected"
        ],
        "title": "Status"
      },
      "classification_status": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Classification Status"
      },
      "error": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Error"
      }
    },
    "type": "object",
    "required": [
      "event_id",
      "status"
    ],
    "title": "EventAck"
  },
  "EventBatch": {
    "properties": {
      "events": {
        "items": {
          "$ref": "#/components/schemas/EventInput"
        },
        "type": "array",
        "maxItems": 100,
        "minItems": 1,
        "title": "Events"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "events"
    ],
    "title": "EventBatch"
  },
  "EventInput": {
    "properties": {
      "event_id": {
        "type": "string",
        "format": "uuid",
        "title": "Event Id"
      },
      "device_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Device Id"
      },
      "occurred_at": {
        "type": "string",
        "format": "date-time",
        "title": "Occurred At"
      },
      "waste_type": {
        "$ref": "#/components/schemas/WasteType"
      },
      "weight_kg": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 50.0,
            "exclusiveMinimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Weight Kg"
      },
      "edge_confidence": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 1.0,
            "minimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Edge Confidence"
      },
      "fill_level_pct": {
        "anyOf": [
          {
            "type": "integer",
            "maximum": 100.0,
            "minimum": 0.0
          },
          {
            "type": "null"
          }
        ],
        "title": "Fill Level Pct"
      },
      "model_version": {
        "type": "string",
        "maxLength": 80,
        "minLength": 1,
        "title": "Model Version"
      },
      "firmware_version": {
        "type": "string",
        "maxLength": 80,
        "minLength": 1,
        "title": "Firmware Version"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "event_id",
      "occurred_at",
      "waste_type",
      "weight_kg",
      "edge_confidence",
      "model_version",
      "firmware_version"
    ],
    "title": "EventInput"
  },
  "EventView": {
    "properties": {
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "event_id": {
        "type": "string",
        "format": "uuid",
        "title": "Event Id"
      },
      "organization_id": {
        "type": "string",
        "format": "uuid",
        "title": "Organization Id"
      },
      "device_id": {
        "type": "string",
        "format": "uuid",
        "title": "Device Id"
      },
      "bin_id": {
        "type": "string",
        "format": "uuid",
        "title": "Bin Id"
      },
      "occurred_at": {
        "type": "string",
        "format": "date-time",
        "title": "Occurred At"
      },
      "received_at": {
        "type": "string",
        "format": "date-time",
        "title": "Received At"
      },
      "weight_kg": {
        "type": "string",
        "title": "Weight Kg"
      },
      "edge_waste_type": {
        "$ref": "#/components/schemas/WasteType"
      },
      "edge_confidence": {
        "type": "number",
        "title": "Edge Confidence"
      },
      "waste_type": {
        "$ref": "#/components/schemas/WasteType"
      },
      "classification_status": {
        "type": "string",
        "enum": [
          "edge_accepted",
          "pending_review",
          "needs_review",
          "reviewed"
        ],
        "title": "Classification Status"
      },
      "classification_source": {
        "type": "string",
        "title": "Classification Source"
      },
      "is_simulated": {
        "type": "boolean",
        "title": "Is Simulated"
      }
    },
    "type": "object",
    "required": [
      "id",
      "event_id",
      "organization_id",
      "device_id",
      "bin_id",
      "occurred_at",
      "received_at",
      "weight_kg",
      "edge_waste_type",
      "edge_confidence",
      "waste_type",
      "classification_status",
      "classification_source",
      "is_simulated"
    ],
    "title": "EventView"
  },
  "FeedbackCaseView": {
    "properties": {
      "event_id": {
        "type": "string",
        "format": "uuid",
        "title": "Event Id"
      },
      "requested_by": {
        "type": "string",
        "format": "uuid",
        "title": "Requested By"
      },
      "expected_type": {
        "type": "string",
        "title": "Expected Type"
      },
      "reason": {
        "type": "string",
        "title": "Reason"
      },
      "status": {
        "type": "string",
        "title": "Status"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      },
      "organization_id": {
        "type": "string",
        "format": "uuid",
        "title": "Organization Id"
      }
    },
    "type": "object",
    "required": [
      "event_id",
      "requested_by",
      "expected_type",
      "reason",
      "status",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived",
      "organization_id"
    ],
    "title": "FeedbackCaseView"
  },
  "FeedbackInput": {
    "properties": {
      "event_id": {
        "type": "string",
        "format": "uuid",
        "title": "Event Id"
      },
      "expected_type": {
        "$ref": "#/components/schemas/WasteType"
      },
      "reason": {
        "type": "string",
        "maxLength": 1000,
        "minLength": 10,
        "title": "Reason"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "event_id",
      "expected_type",
      "reason"
    ],
    "title": "FeedbackInput"
  },
  "FeedbackInputUpdate": {
    "properties": {
      "event_id": {
        "type": "string",
        "format": "uuid",
        "title": "Event Id"
      },
      "expected_type": {
        "$ref": "#/components/schemas/WasteType"
      },
      "reason": {
        "type": "string",
        "maxLength": 1000,
        "minLength": 10,
        "title": "Reason"
      },
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "event_id",
      "expected_type",
      "reason",
      "expected_version"
    ],
    "title": "FeedbackInputUpdate"
  },
  "FileAssetView": {
    "properties": {
      "uploaded_by": {
        "type": "string",
        "format": "uuid",
        "title": "Uploaded By"
      },
      "location_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Location Id"
      },
      "original_name": {
        "type": "string",
        "title": "Original Name"
      },
      "content_type": {
        "type": "string",
        "title": "Content Type"
      },
      "size_bytes": {
        "type": "integer",
        "title": "Size Bytes"
      },
      "sha256": {
        "type": "string",
        "title": "Sha256"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      },
      "organization_id": {
        "type": "string",
        "format": "uuid",
        "title": "Organization Id"
      }
    },
    "type": "object",
    "required": [
      "uploaded_by",
      "original_name",
      "content_type",
      "size_bytes",
      "sha256",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived",
      "organization_id"
    ],
    "title": "FileAssetView"
  },
  "Heartbeat": {
    "properties": {
      "measured_at": {
        "type": "string",
        "format": "date-time",
        "title": "Measured At"
      },
      "fill_level_pct": {
        "anyOf": [
          {
            "type": "integer",
            "maximum": 100.0,
            "minimum": 0.0
          },
          {
            "type": "null"
          }
        ],
        "title": "Fill Level Pct"
      },
      "firmware_version": {
        "type": "string",
        "maxLength": 80,
        "minLength": 1,
        "title": "Firmware Version"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "measured_at",
      "firmware_version"
    ],
    "title": "Heartbeat"
  },
  "HoldInput": {
    "properties": {
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      },
      "hold_active": {
        "type": "boolean",
        "title": "Hold Active"
      },
      "reason": {
        "type": "string",
        "maxLength": 1000,
        "minLength": 3,
        "title": "Reason"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "expected_version",
      "hold_active",
      "reason"
    ],
    "title": "HoldInput"
  },
  "IncidentInput": {
    "properties": {
      "title": {
        "type": "string",
        "maxLength": 255,
        "minLength": 3,
        "title": "Title"
      },
      "severity": {
        "type": "string",
        "enum": [
          "minor",
          "major"
        ],
        "title": "Severity"
      },
      "summary": {
        "type": "string",
        "maxLength": 2000,
        "minLength": 10,
        "title": "Summary"
      },
      "affected_services": {
        "items": {
          "type": "string",
          "enum": [
            "api",
            "database",
            "worker",
            "email",
            "iot",
            "training"
          ]
        },
        "type": "array",
        "maxItems": 6,
        "title": "Affected Services"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "title",
      "severity",
      "summary"
    ],
    "title": "IncidentInput"
  },
  "IncidentInputUpdate": {
    "properties": {
      "title": {
        "type": "string",
        "maxLength": 255,
        "minLength": 3,
        "title": "Title"
      },
      "severity": {
        "type": "string",
        "enum": [
          "minor",
          "major"
        ],
        "title": "Severity"
      },
      "summary": {
        "type": "string",
        "maxLength": 2000,
        "minLength": 10,
        "title": "Summary"
      },
      "affected_services": {
        "items": {
          "type": "string",
          "enum": [
            "api",
            "database",
            "worker",
            "email",
            "iot",
            "training"
          ]
        },
        "type": "array",
        "maxItems": 6,
        "title": "Affected Services"
      },
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "title",
      "severity",
      "summary",
      "expected_version"
    ],
    "title": "IncidentInputUpdate"
  },
  "IncidentUpdate": {
    "properties": {
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      },
      "status": {
        "type": "string",
        "enum": [
          "investigating",
          "identified",
          "monitoring",
          "resolved"
        ],
        "title": "Status"
      },
      "message": {
        "type": "string",
        "maxLength": 1000,
        "minLength": 3,
        "title": "Message"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "expected_version",
      "status",
      "message"
    ],
    "title": "IncidentUpdate"
  },
  "InquiryInput": {
    "properties": {
      "listing_id": {
        "type": "string",
        "format": "uuid",
        "title": "Listing Id"
      },
      "quantity_kg": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 1000000.0,
            "exclusiveMinimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Quantity Kg"
      },
      "price_per_kg": {
        "anyOf": [
          {
            "type": "number",
            "minimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Price Per Kg"
      },
      "pickup_date": {
        "anyOf": [
          {
            "type": "string",
            "format": "date"
          },
          {
            "type": "null"
          }
        ],
        "title": "Pickup Date"
      },
      "message": {
        "type": "string",
        "maxLength": 2000,
        "minLength": 1,
        "title": "Message"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "listing_id",
      "quantity_kg",
      "price_per_kg",
      "message"
    ],
    "title": "InquiryInput"
  },
  "InquiryMessageView": {
    "properties": {
      "inquiry_id": {
        "type": "string",
        "format": "uuid",
        "title": "Inquiry Id"
      },
      "sender_id": {
        "type": "string",
        "format": "uuid",
        "title": "Sender Id"
      },
      "body": {
        "type": "string",
        "title": "Body"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      }
    },
    "type": "object",
    "required": [
      "inquiry_id",
      "sender_id",
      "body",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived"
    ],
    "title": "InquiryMessageView"
  },
  "InquiryTransition": {
    "properties": {
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      },
      "status": {
        "type": "string",
        "enum": [
          "confirmed",
          "declined",
          "withdrawn"
        ],
        "title": "Status"
      },
      "reason": {
        "type": "string",
        "maxLength": 1000,
        "title": "Reason",
        "default": ""
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "expected_version",
      "status"
    ],
    "title": "InquiryTransition"
  },
  "IntegrationInput": {
    "properties": {
      "enabled": {
        "type": "boolean",
        "title": "Enabled"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "enabled"
    ],
    "title": "IntegrationInput"
  },
  "InvitationAcceptance": {
    "properties": {
      "full_name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Full Name"
      },
      "phone": {
        "type": "string",
        "pattern": "^\\+[1-9]\\d{7,14}$",
        "title": "Phone"
      },
      "password": {
        "type": "string",
        "maxLength": 72,
        "minLength": 12,
        "format": "password",
        "title": "Password",
        "writeOnly": true
      },
      "terms_accepted": {
        "type": "boolean",
        "const": true,
        "title": "Terms Accepted"
      },
      "invitation_token": {
        "type": "string",
        "maxLength": 200,
        "minLength": 32,
        "format": "password",
        "title": "Invitation Token",
        "writeOnly": true
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "full_name",
      "phone",
      "password",
      "terms_accepted",
      "invitation_token"
    ],
    "title": "InvitationAcceptance"
  },
  "InvitationInput": {
    "properties": {
      "email": {
        "type": "string",
        "format": "email",
        "title": "Email"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "email"
    ],
    "title": "InvitationInput"
  },
  "InvitationView": {
    "properties": {
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "email": {
        "type": "string",
        "title": "Email"
      },
      "location_id": {
        "type": "string",
        "format": "uuid",
        "title": "Location Id"
      },
      "status": {
        "type": "string",
        "enum": [
          "pending",
          "accepted",
          "expired",
          "revoked"
        ],
        "title": "Status"
      },
      "expires_at": {
        "type": "string",
        "format": "date-time",
        "title": "Expires At"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      }
    },
    "type": "object",
    "required": [
      "id",
      "email",
      "location_id",
      "status",
      "expires_at",
      "created_at"
    ],
    "title": "InvitationView"
  },
  "ListingInput": {
    "properties": {
      "title": {
        "type": "string",
        "maxLength": 255,
        "minLength": 3,
        "title": "Title"
      },
      "description": {
        "type": "string",
        "maxLength": 2000,
        "title": "Description",
        "default": ""
      },
      "waste_type": {
        "$ref": "#/components/schemas/WasteType"
      },
      "material_subtype": {
        "type": "string",
        "maxLength": 120,
        "title": "Material Subtype",
        "default": ""
      },
      "grade": {
        "type": "string",
        "enum": [
          "clean",
          "light",
          "mixed"
        ],
        "title": "Grade",
        "default": "mixed"
      },
      "contamination_pct": {
        "type": "integer",
        "maximum": 100.0,
        "minimum": 0.0,
        "title": "Contamination Pct",
        "default": 0
      },
      "packaging": {
        "type": "string",
        "maxLength": 255,
        "title": "Packaging",
        "default": ""
      },
      "quantity_kg": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 1000000.0,
            "exclusiveMinimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Quantity Kg"
      },
      "minimum_order_kg": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 1000000.0,
            "exclusiveMinimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Minimum Order Kg",
        "default": "1"
      },
      "price_per_kg": {
        "anyOf": [
          {
            "type": "number",
            "minimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Price Per Kg"
      },
      "currency": {
        "type": "string",
        "const": "RWF",
        "title": "Currency",
        "default": "RWF"
      },
      "negotiable": {
        "type": "boolean",
        "title": "Negotiable",
        "default": true
      },
      "availability": {
        "type": "string",
        "enum": [
          "one_off",
          "weekly",
          "monthly"
        ],
        "title": "Availability",
        "default": "one_off"
      },
      "pickup_address": {
        "type": "string",
        "maxLength": 500,
        "minLength": 5,
        "title": "Pickup Address"
      },
      "pickup_guidelines": {
        "type": "string",
        "maxLength": 1000,
        "title": "Pickup Guidelines",
        "default": ""
      },
      "media_asset_ids": {
        "items": {
          "type": "string",
          "format": "uuid"
        },
        "type": "array",
        "maxItems": 6,
        "title": "Media Asset Ids"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "title",
      "waste_type",
      "quantity_kg",
      "price_per_kg",
      "pickup_address"
    ],
    "title": "ListingInput"
  },
  "ListingInputUpdate": {
    "properties": {
      "title": {
        "type": "string",
        "maxLength": 255,
        "minLength": 3,
        "title": "Title"
      },
      "description": {
        "type": "string",
        "maxLength": 2000,
        "title": "Description",
        "default": ""
      },
      "waste_type": {
        "$ref": "#/components/schemas/WasteType"
      },
      "material_subtype": {
        "type": "string",
        "maxLength": 120,
        "title": "Material Subtype",
        "default": ""
      },
      "grade": {
        "type": "string",
        "enum": [
          "clean",
          "light",
          "mixed"
        ],
        "title": "Grade",
        "default": "mixed"
      },
      "contamination_pct": {
        "type": "integer",
        "maximum": 100.0,
        "minimum": 0.0,
        "title": "Contamination Pct",
        "default": 0
      },
      "packaging": {
        "type": "string",
        "maxLength": 255,
        "title": "Packaging",
        "default": ""
      },
      "quantity_kg": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 1000000.0,
            "exclusiveMinimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Quantity Kg"
      },
      "minimum_order_kg": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 1000000.0,
            "exclusiveMinimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Minimum Order Kg",
        "default": "1"
      },
      "price_per_kg": {
        "anyOf": [
          {
            "type": "number",
            "minimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Price Per Kg"
      },
      "currency": {
        "type": "string",
        "const": "RWF",
        "title": "Currency",
        "default": "RWF"
      },
      "negotiable": {
        "type": "boolean",
        "title": "Negotiable",
        "default": true
      },
      "availability": {
        "type": "string",
        "enum": [
          "one_off",
          "weekly",
          "monthly"
        ],
        "title": "Availability",
        "default": "one_off"
      },
      "pickup_address": {
        "type": "string",
        "maxLength": 500,
        "minLength": 5,
        "title": "Pickup Address"
      },
      "pickup_guidelines": {
        "type": "string",
        "maxLength": 1000,
        "title": "Pickup Guidelines",
        "default": ""
      },
      "media_asset_ids": {
        "items": {
          "type": "string",
          "format": "uuid"
        },
        "type": "array",
        "maxItems": 6,
        "title": "Media Asset Ids"
      },
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "title",
      "waste_type",
      "quantity_kg",
      "price_per_kg",
      "pickup_address",
      "expected_version"
    ],
    "title": "ListingInputUpdate"
  },
  "ListingTransition": {
    "properties": {
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      },
      "status": {
        "type": "string",
        "enum": [
          "draft",
          "active",
          "paused",
          "closed"
        ],
        "title": "Status"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "expected_version",
      "status"
    ],
    "title": "ListingTransition"
  },
  "LocationBinInput": {
    "properties": {
      "label": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Label"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "label"
    ],
    "title": "LocationBinInput"
  },
  "LocationView": {
    "properties": {
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "name": {
        "type": "string",
        "title": "Name"
      },
      "country_code": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Country Code"
      },
      "district": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "District"
      },
      "sector": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Sector"
      },
      "address": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Address"
      },
      "contact_phone": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Contact Phone"
      }
    },
    "type": "object",
    "required": [
      "id",
      "name",
      "country_code",
      "district",
      "sector",
      "address",
      "contact_phone"
    ],
    "title": "LocationView"
  },
  "Login": {
    "properties": {
      "email": {
        "type": "string",
        "format": "email",
        "title": "Email"
      },
      "password": {
        "type": "string",
        "maxLength": 72,
        "minLength": 1,
        "format": "password",
        "title": "Password",
        "writeOnly": true
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "email",
      "password"
    ],
    "title": "Login"
  },
  "ManualSubmissionInput": {
    "properties": {
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      },
      "submission_reference": {
        "type": "string",
        "maxLength": 255,
        "minLength": 3,
        "title": "Submission Reference"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "expected_version",
      "submission_reference"
    ],
    "title": "ManualSubmissionInput"
  },
  "MarketplaceInquiryView": {
    "properties": {
      "listing_id": {
        "type": "string",
        "format": "uuid",
        "title": "Listing Id"
      },
      "buyer_id": {
        "type": "string",
        "format": "uuid",
        "title": "Buyer Id"
      },
      "seller_id": {
        "type": "string",
        "format": "uuid",
        "title": "Seller Id"
      },
      "quantity_kg": {
        "type": "string",
        "title": "Quantity Kg"
      },
      "price_per_kg": {
        "type": "string",
        "title": "Price Per Kg"
      },
      "pickup_date": {
        "anyOf": [
          {
            "type": "string",
            "format": "date"
          },
          {
            "type": "null"
          }
        ],
        "title": "Pickup Date"
      },
      "status": {
        "type": "string",
        "title": "Status"
      },
      "last_offer_by": {
        "type": "string",
        "format": "uuid",
        "title": "Last Offer By"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      }
    },
    "type": "object",
    "required": [
      "listing_id",
      "buyer_id",
      "seller_id",
      "quantity_kg",
      "price_per_kg",
      "status",
      "last_offer_by",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived"
    ],
    "title": "MarketplaceInquiryView"
  },
  "MarketplaceListingView": {
    "properties": {
      "title": {
        "type": "string",
        "title": "Title"
      },
      "description": {
        "type": "string",
        "title": "Description"
      },
      "waste_type": {
        "type": "string",
        "title": "Waste Type"
      },
      "material_subtype": {
        "type": "string",
        "title": "Material Subtype"
      },
      "grade": {
        "type": "string",
        "title": "Grade"
      },
      "contamination_pct": {
        "type": "integer",
        "title": "Contamination Pct"
      },
      "packaging": {
        "type": "string",
        "title": "Packaging"
      },
      "quantity_kg": {
        "type": "string",
        "title": "Quantity Kg"
      },
      "available_kg": {
        "type": "string",
        "title": "Available Kg"
      },
      "minimum_order_kg": {
        "type": "string",
        "title": "Minimum Order Kg"
      },
      "price_per_kg": {
        "type": "string",
        "title": "Price Per Kg"
      },
      "currency": {
        "type": "string",
        "title": "Currency"
      },
      "negotiable": {
        "type": "boolean",
        "title": "Negotiable"
      },
      "availability": {
        "type": "string",
        "title": "Availability"
      },
      "pickup_address": {
        "type": "string",
        "title": "Pickup Address"
      },
      "pickup_guidelines": {
        "type": "string",
        "title": "Pickup Guidelines"
      },
      "media_asset_ids": {
        "items": {},
        "type": "array",
        "title": "Media Asset Ids"
      },
      "status": {
        "type": "string",
        "title": "Status"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      },
      "organization_id": {
        "type": "string",
        "format": "uuid",
        "title": "Organization Id"
      }
    },
    "type": "object",
    "required": [
      "title",
      "description",
      "waste_type",
      "material_subtype",
      "grade",
      "contamination_pct",
      "packaging",
      "quantity_kg",
      "available_kg",
      "minimum_order_kg",
      "price_per_kg",
      "currency",
      "negotiable",
      "availability",
      "pickup_address",
      "pickup_guidelines",
      "media_asset_ids",
      "status",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived",
      "organization_id"
    ],
    "title": "MarketplaceListingView"
  },
  "MarketplaceOrderView": {
    "properties": {
      "inquiry_id": {
        "type": "string",
        "format": "uuid",
        "title": "Inquiry Id"
      },
      "listing_id": {
        "type": "string",
        "format": "uuid",
        "title": "Listing Id"
      },
      "buyer_id": {
        "type": "string",
        "format": "uuid",
        "title": "Buyer Id"
      },
      "seller_id": {
        "type": "string",
        "format": "uuid",
        "title": "Seller Id"
      },
      "quantity_kg": {
        "type": "string",
        "title": "Quantity Kg"
      },
      "price_per_kg": {
        "type": "string",
        "title": "Price Per Kg"
      },
      "total_amount": {
        "type": "string",
        "title": "Total Amount"
      },
      "currency": {
        "type": "string",
        "title": "Currency"
      },
      "pickup_date": {
        "anyOf": [
          {
            "type": "string",
            "format": "date"
          },
          {
            "type": "null"
          }
        ],
        "title": "Pickup Date"
      },
      "status": {
        "type": "string",
        "title": "Status"
      },
      "is_simulated": {
        "type": "boolean",
        "title": "Is Simulated"
      },
      "rating": {
        "anyOf": [
          {
            "type": "integer"
          },
          {
            "type": "null"
          }
        ],
        "title": "Rating"
      },
      "rating_comment": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Rating Comment"
      },
      "terms": {
        "additionalProperties": true,
        "type": "object",
        "title": "Terms"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      }
    },
    "type": "object",
    "required": [
      "inquiry_id",
      "listing_id",
      "buyer_id",
      "seller_id",
      "quantity_kg",
      "price_per_kg",
      "total_amount",
      "currency",
      "status",
      "is_simulated",
      "terms",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived"
    ],
    "title": "MarketplaceOrderView"
  },
  "MembershipAcceptance": {
    "properties": {
      "full_name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Full Name"
      },
      "phone": {
        "type": "string",
        "pattern": "^\\+[1-9]\\d{7,14}$",
        "title": "Phone"
      },
      "password": {
        "type": "string",
        "maxLength": 72,
        "minLength": 12,
        "format": "password",
        "title": "Password",
        "writeOnly": true
      },
      "terms_accepted": {
        "type": "boolean",
        "const": true,
        "title": "Terms Accepted"
      },
      "invitation_token": {
        "type": "string",
        "maxLength": 200,
        "minLength": 32,
        "format": "password",
        "title": "Invitation Token",
        "writeOnly": true
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "full_name",
      "phone",
      "password",
      "terms_accepted",
      "invitation_token"
    ],
    "title": "MembershipAcceptance"
  },
  "MembershipInvitationView": {
    "properties": {
      "email": {
        "type": "string",
        "title": "Email"
      },
      "role": {
        "type": "string",
        "title": "Role"
      },
      "organization_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Organization Id"
      },
      "driver_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Driver Id"
      },
      "invited_by": {
        "type": "string",
        "format": "uuid",
        "title": "Invited By"
      },
      "expires_at": {
        "type": "string",
        "format": "date-time",
        "title": "Expires At"
      },
      "accepted_at": {
        "anyOf": [
          {
            "type": "string",
            "format": "date-time"
          },
          {
            "type": "null"
          }
        ],
        "title": "Accepted At"
      },
      "revoked_at": {
        "anyOf": [
          {
            "type": "string",
            "format": "date-time"
          },
          {
            "type": "null"
          }
        ],
        "title": "Revoked At"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      }
    },
    "type": "object",
    "required": [
      "email",
      "role",
      "invited_by",
      "expires_at",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived"
    ],
    "title": "MembershipInvitationView"
  },
  "MessageInput": {
    "properties": {
      "body": {
        "type": "string",
        "maxLength": 2000,
        "minLength": 1,
        "title": "Body"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "body"
    ],
    "title": "MessageInput"
  },
  "ModelInput": {
    "properties": {
      "name": {
        "type": "string",
        "maxLength": 120,
        "minLength": 2,
        "title": "Name"
      },
      "artifact_reference": {
        "type": "string",
        "maxLength": 500,
        "minLength": 3,
        "title": "Artifact Reference"
      },
      "artifact_sha256": {
        "type": "string",
        "pattern": "^[0-9a-f]{64}$",
        "title": "Artifact Sha256"
      },
      "metrics": {
        "$ref": "#/components/schemas/ReportedModelMetrics"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "name",
      "artifact_reference",
      "artifact_sha256"
    ],
    "title": "ModelInput"
  },
  "ModelInputUpdate": {
    "properties": {
      "name": {
        "type": "string",
        "maxLength": 120,
        "minLength": 2,
        "title": "Name"
      },
      "artifact_reference": {
        "type": "string",
        "maxLength": 500,
        "minLength": 3,
        "title": "Artifact Reference"
      },
      "artifact_sha256": {
        "type": "string",
        "pattern": "^[0-9a-f]{64}$",
        "title": "Artifact Sha256"
      },
      "metrics": {
        "$ref": "#/components/schemas/ReportedModelMetrics"
      },
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "name",
      "artifact_reference",
      "artifact_sha256",
      "expected_version"
    ],
    "title": "ModelInputUpdate"
  },
  "ModelVersionView": {
    "properties": {
      "name": {
        "type": "string",
        "title": "Name"
      },
      "artifact_reference": {
        "type": "string",
        "title": "Artifact Reference"
      },
      "artifact_sha256": {
        "type": "string",
        "title": "Artifact Sha256"
      },
      "status": {
        "type": "string",
        "title": "Status"
      },
      "metrics": {
        "additionalProperties": true,
        "type": "object",
        "title": "Metrics"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      }
    },
    "type": "object",
    "required": [
      "name",
      "artifact_reference",
      "artifact_sha256",
      "status",
      "metrics",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived"
    ],
    "title": "ModelVersionView"
  },
  "NotificationView": {
    "properties": {
      "user_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "User Id"
      },
      "organization_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Organization Id"
      },
      "title": {
        "type": "string",
        "title": "Title"
      },
      "body": {
        "type": "string",
        "title": "Body"
      },
      "category": {
        "type": "string",
        "title": "Category"
      },
      "href": {
        "type": "string",
        "title": "Href"
      },
      "read_at": {
        "anyOf": [
          {
            "type": "string",
            "format": "date-time"
          },
          {
            "type": "null"
          }
        ],
        "title": "Read At"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      }
    },
    "type": "object",
    "required": [
      "title",
      "body",
      "category",
      "href",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived"
    ],
    "title": "NotificationView"
  },
  "ObligationInput": {
    "properties": {
      "title": {
        "type": "string",
        "maxLength": 255,
        "minLength": 3,
        "title": "Title"
      },
      "description": {
        "type": "string",
        "maxLength": 2000,
        "title": "Description",
        "default": ""
      },
      "due_date": {
        "type": "string",
        "format": "date",
        "title": "Due Date"
      },
      "status": {
        "type": "string",
        "enum": [
          "open",
          "met",
          "at_risk",
          "overdue"
        ],
        "title": "Status",
        "default": "open"
      },
      "evidence_reference": {
        "anyOf": [
          {
            "type": "string",
            "maxLength": 500,
            "minLength": 3
          },
          {
            "type": "null"
          }
        ],
        "title": "Evidence Reference"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "title",
      "due_date"
    ],
    "title": "ObligationInput"
  },
  "ObligationInputUpdate": {
    "properties": {
      "title": {
        "type": "string",
        "maxLength": 255,
        "minLength": 3,
        "title": "Title"
      },
      "description": {
        "type": "string",
        "maxLength": 2000,
        "title": "Description",
        "default": ""
      },
      "due_date": {
        "type": "string",
        "format": "date",
        "title": "Due Date"
      },
      "status": {
        "type": "string",
        "enum": [
          "open",
          "met",
          "at_risk",
          "overdue"
        ],
        "title": "Status",
        "default": "open"
      },
      "evidence_reference": {
        "anyOf": [
          {
            "type": "string",
            "maxLength": 500,
            "minLength": 3
          },
          {
            "type": "null"
          }
        ],
        "title": "Evidence Reference"
      },
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "title",
      "due_date",
      "expected_version"
    ],
    "title": "ObligationInputUpdate"
  },
  "OfferInput": {
    "properties": {
      "quantity_kg": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 1000000.0,
            "exclusiveMinimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Quantity Kg"
      },
      "price_per_kg": {
        "anyOf": [
          {
            "type": "number",
            "minimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Price Per Kg"
      },
      "pickup_date": {
        "anyOf": [
          {
            "type": "string",
            "format": "date"
          },
          {
            "type": "null"
          }
        ],
        "title": "Pickup Date"
      },
      "message": {
        "type": "string",
        "maxLength": 2000,
        "title": "Message",
        "default": ""
      },
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "quantity_kg",
      "price_per_kg",
      "expected_version"
    ],
    "title": "OfferInput"
  },
  "OnboardingCompletion": {
    "properties": {
      "company_id": {
        "type": "string",
        "format": "uuid",
        "title": "Company Id"
      },
      "completed_at": {
        "type": "string",
        "format": "date-time",
        "title": "Completed At"
      }
    },
    "type": "object",
    "required": [
      "company_id",
      "completed_at"
    ],
    "title": "OnboardingCompletion"
  },
  "OnboardingProgress": {
    "properties": {
      "company_id": {
        "type": "string",
        "format": "uuid",
        "title": "Company Id"
      },
      "profile_complete": {
        "type": "boolean",
        "title": "Profile Complete"
      },
      "location_count": {
        "type": "integer",
        "title": "Location Count"
      },
      "completed_at": {
        "anyOf": [
          {
            "type": "string",
            "format": "date-time"
          },
          {
            "type": "null"
          }
        ],
        "title": "Completed At"
      },
      "next_step": {
        "type": "string",
        "enum": [
          "completed",
          "complete_company_profile",
          "add_locations",
          "complete_onboarding"
        ],
        "title": "Next Step"
      }
    },
    "type": "object",
    "required": [
      "company_id",
      "profile_complete",
      "location_count",
      "completed_at",
      "next_step"
    ],
    "title": "OnboardingProgress"
  },
  "OperationalAlertView": {
    "properties": {
      "source_key": {
        "type": "string",
        "title": "Source Key"
      },
      "bin_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Bin Id"
      },
      "title": {
        "type": "string",
        "title": "Title"
      },
      "description": {
        "type": "string",
        "title": "Description"
      },
      "severity": {
        "type": "string",
        "title": "Severity"
      },
      "status": {
        "type": "string",
        "title": "Status"
      },
      "condition_active": {
        "type": "boolean",
        "title": "Condition Active"
      },
      "acknowledged_by": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Acknowledged By"
      },
      "resolved_by": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Resolved By"
      },
      "resolution_note": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Resolution Note"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      },
      "organization_id": {
        "type": "string",
        "format": "uuid",
        "title": "Organization Id"
      }
    },
    "type": "object",
    "required": [
      "source_key",
      "title",
      "description",
      "severity",
      "status",
      "condition_active",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived",
      "organization_id"
    ],
    "title": "OperationalAlertView"
  },
  "OrganizationInput": {
    "properties": {
      "name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Name"
      },
      "business_type": {
        "type": "string",
        "pattern": "^(hotel|hospital|factory|supermarket|office|other)$",
        "title": "Business Type"
      },
      "is_sandbox": {
        "type": "boolean",
        "title": "Is Sandbox",
        "default": false
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "name",
      "business_type"
    ],
    "title": "OrganizationInput"
  },
  "OtpVerification": {
    "properties": {
      "otp": {
        "type": "string",
        "pattern": "^\\d{6}$",
        "title": "Otp",
        "description": "Six-digit email OTP"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "otp"
    ],
    "title": "OtpVerification"
  },
  "PasswordChangeInput": {
    "properties": {
      "current_password": {
        "type": "string",
        "maxLength": 72,
        "minLength": 1,
        "format": "password",
        "title": "Current Password",
        "writeOnly": true
      },
      "new_password": {
        "type": "string",
        "maxLength": 72,
        "minLength": 12,
        "format": "password",
        "title": "New Password",
        "writeOnly": true
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "current_password",
      "new_password"
    ],
    "title": "PasswordChangeInput"
  },
  "PasswordRecoveryInput": {
    "properties": {
      "email": {
        "type": "string",
        "format": "email",
        "title": "Email"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "email"
    ],
    "title": "PasswordRecoveryInput"
  },
  "PasswordRecoveryVerification": {
    "properties": {
      "registration_id": {
        "type": "string",
        "format": "uuid",
        "title": "Registration Id"
      },
      "otp": {
        "type": "string",
        "pattern": "^\\d{6}$",
        "title": "Otp"
      },
      "new_password": {
        "type": "string",
        "maxLength": 72,
        "minLength": 12,
        "format": "password",
        "title": "New Password",
        "writeOnly": true
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "registration_id",
      "otp",
      "new_password"
    ],
    "title": "PasswordRecoveryVerification"
  },
  "PayerInput": {
    "properties": {
      "organization_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Organization Id"
      },
      "name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Name"
      },
      "payer_type": {
        "type": "string",
        "enum": [
          "resident",
          "business"
        ],
        "title": "Payer Type"
      },
      "category": {
        "type": "string",
        "enum": [
          "Household",
          "Commercial",
          "Hospitality",
          "Institution"
        ],
        "title": "Category"
      },
      "phone": {
        "type": "string",
        "pattern": "^\\+[1-9]\\d{7,14}$",
        "title": "Phone"
      },
      "email": {
        "anyOf": [
          {
            "type": "string",
            "format": "email"
          },
          {
            "type": "null"
          }
        ],
        "title": "Email"
      },
      "zone": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Zone"
      },
      "sector": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Sector"
      },
      "address": {
        "type": "string",
        "maxLength": 500,
        "minLength": 5,
        "title": "Address"
      },
      "monthly_fee": {
        "anyOf": [
          {
            "type": "number",
            "minimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Monthly Fee"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "name",
      "payer_type",
      "category",
      "phone",
      "zone",
      "sector",
      "address",
      "monthly_fee"
    ],
    "title": "PayerInput"
  },
  "PayerInputUpdate": {
    "properties": {
      "organization_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Organization Id"
      },
      "name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Name"
      },
      "payer_type": {
        "type": "string",
        "enum": [
          "resident",
          "business"
        ],
        "title": "Payer Type"
      },
      "category": {
        "type": "string",
        "enum": [
          "Household",
          "Commercial",
          "Hospitality",
          "Institution"
        ],
        "title": "Category"
      },
      "phone": {
        "type": "string",
        "pattern": "^\\+[1-9]\\d{7,14}$",
        "title": "Phone"
      },
      "email": {
        "anyOf": [
          {
            "type": "string",
            "format": "email"
          },
          {
            "type": "null"
          }
        ],
        "title": "Email"
      },
      "zone": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Zone"
      },
      "sector": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Sector"
      },
      "address": {
        "type": "string",
        "maxLength": 500,
        "minLength": 5,
        "title": "Address"
      },
      "monthly_fee": {
        "anyOf": [
          {
            "type": "number",
            "minimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Monthly Fee"
      },
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "name",
      "payer_type",
      "category",
      "phone",
      "zone",
      "sector",
      "address",
      "monthly_fee",
      "expected_version"
    ],
    "title": "PayerInputUpdate"
  },
  "PayerLink": {
    "properties": {
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      },
      "payer_id": {
        "type": "string",
        "format": "uuid",
        "title": "Payer Id"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "expected_version",
      "payer_id"
    ],
    "title": "PayerLink"
  },
  "PaymentDecision": {
    "properties": {
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      },
      "status": {
        "type": "string",
        "enum": [
          "confirmed",
          "rejected"
        ],
        "title": "Status"
      },
      "reason": {
        "type": "string",
        "maxLength": 1000,
        "minLength": 3,
        "title": "Reason"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "expected_version",
      "status",
      "reason"
    ],
    "title": "PaymentDecision"
  },
  "PaymentInput": {
    "properties": {
      "request_id": {
        "type": "string",
        "format": "uuid",
        "title": "Request Id",
        "description": "Stable idempotency identifier; reuse it when retrying this payment"
      },
      "amount": {
        "anyOf": [
          {
            "type": "number",
            "exclusiveMinimum": 0.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Amount"
      },
      "currency": {
        "type": "string",
        "const": "RWF",
        "title": "Currency",
        "default": "RWF"
      },
      "method": {
        "type": "string",
        "enum": [
          "MoMo",
          "Airtel Money",
          "Bank Transfer",
          "Cash"
        ],
        "title": "Method"
      },
      "mode": {
        "type": "string",
        "enum": [
          "manual",
          "simulated",
          "provider"
        ],
        "title": "Mode"
      },
      "reference": {
        "type": "string",
        "maxLength": 120,
        "title": "Reference",
        "default": ""
      },
      "note": {
        "type": "string",
        "maxLength": 1000,
        "title": "Note",
        "default": ""
      },
      "period": {
        "anyOf": [
          {
            "type": "string",
            "pattern": "^\\d{4}-(0[1-9]|1[0-2])$"
          },
          {
            "type": "null"
          }
        ],
        "title": "Period"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "request_id",
      "amount",
      "method",
      "mode"
    ],
    "title": "PaymentInput"
  },
  "PaymentView": {
    "properties": {
      "actor_id": {
        "type": "string",
        "format": "uuid",
        "title": "Actor Id"
      },
      "request_id": {
        "type": "string",
        "format": "uuid",
        "title": "Request Id"
      },
      "payer_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Payer Id"
      },
      "order_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Order Id"
      },
      "amount": {
        "type": "string",
        "title": "Amount"
      },
      "currency": {
        "type": "string",
        "title": "Currency"
      },
      "period": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Period"
      },
      "method": {
        "type": "string",
        "title": "Method"
      },
      "mode": {
        "type": "string",
        "title": "Mode"
      },
      "status": {
        "type": "string",
        "title": "Status"
      },
      "reference": {
        "type": "string",
        "title": "Reference"
      },
      "note": {
        "type": "string",
        "title": "Note"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      }
    },
    "type": "object",
    "required": [
      "actor_id",
      "request_id",
      "amount",
      "currency",
      "method",
      "mode",
      "status",
      "reference",
      "note",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived"
    ],
    "title": "PaymentView"
  },
  "PendingRegistration": {
    "properties": {
      "registration_id": {
        "type": "string",
        "format": "uuid",
        "title": "Registration Id"
      },
      "status": {
        "type": "string",
        "const": "email_verification_required",
        "title": "Status"
      },
      "expires_at": {
        "type": "string",
        "format": "date-time",
        "title": "Expires At"
      },
      "resend_after_seconds": {
        "type": "integer",
        "title": "Resend After Seconds"
      }
    },
    "type": "object",
    "required": [
      "registration_id",
      "status",
      "expires_at",
      "resend_after_seconds"
    ],
    "title": "PendingRegistration"
  },
  "PersonalProfileInput": {
    "properties": {
      "full_name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Full Name"
      },
      "phone": {
        "type": "string",
        "pattern": "^\\+[1-9]\\d{7,14}$",
        "title": "Phone"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "full_name",
      "phone"
    ],
    "title": "PersonalProfileInput"
  },
  "RatingInput": {
    "properties": {
      "rating": {
        "type": "integer",
        "maximum": 5.0,
        "minimum": 1.0,
        "title": "Rating"
      },
      "comment": {
        "type": "string",
        "maxLength": 1000,
        "title": "Comment",
        "default": ""
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "rating"
    ],
    "title": "RatingInput"
  },
  "ReportInput": {
    "properties": {
      "organization_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Organization Id"
      },
      "report_type": {
        "type": "string",
        "enum": [
          "waste-summary",
          "district-payments",
          "collections",
          "marketplace-sales"
        ],
        "title": "Report Type"
      },
      "start_date": {
        "type": "string",
        "format": "date",
        "title": "Start Date"
      },
      "end_date": {
        "type": "string",
        "format": "date",
        "title": "End Date"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "report_type",
      "start_date",
      "end_date"
    ],
    "title": "ReportInput"
  },
  "ReportView": {
    "properties": {
      "location_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Location Id"
      },
      "report_type": {
        "type": "string",
        "title": "Report Type"
      },
      "start_date": {
        "type": "string",
        "format": "date",
        "title": "Start Date"
      },
      "end_date": {
        "type": "string",
        "format": "date",
        "title": "End Date"
      },
      "status": {
        "type": "string",
        "title": "Status"
      },
      "submission_reference": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Submission Reference"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      },
      "organization_id": {
        "type": "string",
        "format": "uuid",
        "title": "Organization Id"
      }
    },
    "type": "object",
    "required": [
      "report_type",
      "start_date",
      "end_date",
      "status",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived",
      "organization_id"
    ],
    "title": "ReportView"
  },
  "ReportedModelMetrics": {
    "properties": {
      "accuracy": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 1.0,
            "minimum": 0.0
          },
          {
            "type": "null"
          }
        ],
        "title": "Accuracy"
      },
      "precision": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 1.0,
            "minimum": 0.0
          },
          {
            "type": "null"
          }
        ],
        "title": "Precision"
      },
      "recall": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 1.0,
            "minimum": 0.0
          },
          {
            "type": "null"
          }
        ],
        "title": "Recall"
      },
      "f1": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 1.0,
            "minimum": 0.0
          },
          {
            "type": "null"
          }
        ],
        "title": "F1"
      },
      "latency_ms": {
        "anyOf": [
          {
            "type": "number",
            "minimum": 0.0
          },
          {
            "type": "null"
          }
        ],
        "title": "Latency Ms"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "title": "ReportedModelMetrics"
  },
  "ReviewInput": {
    "properties": {
      "waste_type": {
        "$ref": "#/components/schemas/WasteType"
      },
      "reason": {
        "type": "string",
        "maxLength": 1000,
        "minLength": 10,
        "title": "Reason"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "waste_type",
      "reason"
    ],
    "title": "ReviewInput"
  },
  "Revision": {
    "properties": {
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "expected_version"
    ],
    "title": "Revision"
  },
  "RouteInput": {
    "properties": {
      "name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Name"
      },
      "driver_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Driver Id"
      },
      "district_id": {
        "type": "string",
        "format": "uuid",
        "title": "District Id"
      },
      "sector": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Sector"
      },
      "notes": {
        "type": "string",
        "maxLength": 1000,
        "title": "Notes",
        "default": ""
      },
      "stops": {
        "items": {
          "$ref": "#/components/schemas/RouteStopInput"
        },
        "type": "array",
        "maxItems": 100,
        "title": "Stops"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "name",
      "district_id",
      "sector"
    ],
    "title": "RouteInput"
  },
  "RouteInputUpdate": {
    "properties": {
      "name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Name"
      },
      "driver_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Driver Id"
      },
      "district_id": {
        "type": "string",
        "format": "uuid",
        "title": "District Id"
      },
      "sector": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Sector"
      },
      "notes": {
        "type": "string",
        "maxLength": 1000,
        "title": "Notes",
        "default": ""
      },
      "stops": {
        "items": {
          "$ref": "#/components/schemas/RouteStopInput"
        },
        "type": "array",
        "maxItems": 100,
        "title": "Stops"
      },
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "name",
      "district_id",
      "sector",
      "expected_version"
    ],
    "title": "RouteInputUpdate"
  },
  "RouteStopInput": {
    "properties": {
      "location_id": {
        "type": "string",
        "format": "uuid",
        "title": "Location Id"
      },
      "latitude": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 90.0,
            "minimum": -90.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Latitude"
      },
      "longitude": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 180.0,
            "minimum": -180.0
          },
          {
            "type": "string"
          }
        ],
        "title": "Longitude"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "location_id",
      "latitude",
      "longitude"
    ],
    "title": "RouteStopInput"
  },
  "SandboxDecision": {
    "properties": {
      "is_sandbox": {
        "type": "boolean",
        "title": "Is Sandbox"
      },
      "reason": {
        "type": "string",
        "maxLength": 1000,
        "minLength": 10,
        "title": "Reason"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "is_sandbox",
      "reason"
    ],
    "title": "SandboxDecision"
  },
  "SavedSellerInput": {
    "properties": {
      "seller_id": {
        "type": "string",
        "format": "uuid",
        "title": "Seller Id"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "seller_id"
    ],
    "title": "SavedSellerInput"
  },
  "SavedSellerInputUpdate": {
    "properties": {
      "seller_id": {
        "type": "string",
        "format": "uuid",
        "title": "Seller Id"
      },
      "expected_version": {
        "type": "integer",
        "minimum": 1.0,
        "title": "Expected Version"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "seller_id",
      "expected_version"
    ],
    "title": "SavedSellerInputUpdate"
  },
  "SavedSellerView": {
    "properties": {
      "seller_id": {
        "type": "string",
        "format": "uuid",
        "title": "Seller Id"
      },
      "seller_name": {
        "type": "string",
        "title": "Seller Name"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      },
      "organization_id": {
        "type": "string",
        "format": "uuid",
        "title": "Organization Id"
      }
    },
    "type": "object",
    "required": [
      "seller_id",
      "seller_name",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived",
      "organization_id"
    ],
    "title": "SavedSellerView"
  },
  "ServiceAreaView": {
    "properties": {
      "district_id": {
        "type": "string",
        "format": "uuid",
        "title": "District Id"
      },
      "collector_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Collector Id"
      },
      "name": {
        "type": "string",
        "title": "Name"
      },
      "sector": {
        "type": "string",
        "title": "Sector"
      },
      "address": {
        "type": "string",
        "title": "Address"
      },
      "latitude": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Latitude"
      },
      "longitude": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Longitude"
      },
      "boundary": {
        "items": {},
        "type": "array",
        "title": "Boundary"
      },
      "is_active": {
        "type": "boolean",
        "title": "Is Active"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      }
    },
    "type": "object",
    "required": [
      "district_id",
      "name",
      "sector",
      "address",
      "boundary",
      "is_active",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived"
    ],
    "title": "ServiceAreaView"
  },
  "SettingsInput-Input": {
    "properties": {
      "email_notifications": {
        "type": "boolean",
        "title": "Email Notifications",
        "default": true
      },
      "low_fill_threshold": {
        "type": "integer",
        "maximum": 100.0,
        "minimum": 0.0,
        "title": "Low Fill Threshold",
        "default": 20
      },
      "high_fill_threshold": {
        "type": "integer",
        "maximum": 100.0,
        "minimum": 0.0,
        "title": "High Fill Threshold",
        "default": 80
      },
      "monthly_waste_target_kg": {
        "anyOf": [
          {
            "type": "number",
            "maximum": 10000000.0,
            "exclusiveMinimum": 0.0
          },
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Monthly Waste Target Kg"
      },
      "accepted_materials": {
        "items": {
          "$ref": "#/components/schemas/WasteType"
        },
        "type": "array",
        "maxItems": 8,
        "title": "Accepted Materials"
      },
      "marketplace_description": {
        "type": "string",
        "maxLength": 2000,
        "title": "Marketplace Description",
        "default": ""
      },
      "evidence_asset_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Evidence Asset Id"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "title": "SettingsInput"
  },
  "SettingsInput-Output": {
    "properties": {
      "email_notifications": {
        "type": "boolean",
        "title": "Email Notifications",
        "default": true
      },
      "low_fill_threshold": {
        "type": "integer",
        "maximum": 100.0,
        "minimum": 0.0,
        "title": "Low Fill Threshold",
        "default": 20
      },
      "high_fill_threshold": {
        "type": "integer",
        "maximum": 100.0,
        "minimum": 0.0,
        "title": "High Fill Threshold",
        "default": 80
      },
      "monthly_waste_target_kg": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ],
        "title": "Monthly Waste Target Kg"
      },
      "accepted_materials": {
        "items": {
          "$ref": "#/components/schemas/WasteType"
        },
        "type": "array",
        "maxItems": 8,
        "title": "Accepted Materials"
      },
      "marketplace_description": {
        "type": "string",
        "maxLength": 2000,
        "title": "Marketplace Description",
        "default": ""
      },
      "evidence_asset_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Evidence Asset Id"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "title": "SettingsInput"
  },
  "ShiftInput": {
    "properties": {
      "day": {
        "type": "string",
        "format": "date",
        "title": "Day"
      },
      "shift": {
        "type": "string",
        "enum": [
          "morning",
          "afternoon",
          "off"
        ],
        "title": "Shift"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "day",
      "shift"
    ],
    "title": "ShiftInput"
  },
  "StaffInvitationInput": {
    "properties": {
      "email": {
        "type": "string",
        "format": "email",
        "title": "Email"
      },
      "role": {
        "type": "string",
        "enum": [
          "org_manager",
          "org_viewer"
        ],
        "title": "Role"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "email",
      "role"
    ],
    "title": "StaffInvitationInput"
  },
  "Summary": {
    "properties": {
      "organization_id": {
        "type": "string",
        "format": "uuid",
        "title": "Organization Id"
      },
      "start": {
        "type": "string",
        "format": "date-time",
        "title": "Start"
      },
      "end": {
        "type": "string",
        "format": "date-time",
        "title": "End"
      },
      "event_count": {
        "type": "integer",
        "title": "Event Count"
      },
      "total_weight_kg": {
        "type": "string",
        "title": "Total Weight Kg"
      },
      "include_simulated": {
        "type": "boolean",
        "title": "Include Simulated"
      },
      "breakdown": {
        "items": {
          "$ref": "#/components/schemas/Breakdown"
        },
        "type": "array",
        "title": "Breakdown"
      },
      "notice": {
        "type": "string",
        "title": "Notice"
      }
    },
    "type": "object",
    "required": [
      "organization_id",
      "start",
      "end",
      "event_count",
      "total_weight_kg",
      "include_simulated",
      "breakdown",
      "notice"
    ],
    "title": "Summary"
  },
  "SupportIncidentView": {
    "properties": {
      "title": {
        "type": "string",
        "title": "Title"
      },
      "severity": {
        "type": "string",
        "title": "Severity"
      },
      "status": {
        "type": "string",
        "title": "Status"
      },
      "summary": {
        "type": "string",
        "title": "Summary"
      },
      "affected_services": {
        "items": {},
        "type": "array",
        "title": "Affected Services"
      },
      "updates": {
        "items": {},
        "type": "array",
        "title": "Updates"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      }
    },
    "type": "object",
    "required": [
      "title",
      "severity",
      "status",
      "summary",
      "affected_services",
      "updates",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived"
    ],
    "title": "SupportIncidentView"
  },
  "TokenResponse": {
    "properties": {
      "access_token": {
        "type": "string",
        "title": "Access Token"
      },
      "token_type": {
        "type": "string",
        "const": "bearer",
        "title": "Token Type"
      },
      "expires_in": {
        "type": "integer",
        "title": "Expires In"
      }
    },
    "type": "object",
    "required": [
      "access_token",
      "token_type",
      "expires_in"
    ],
    "title": "TokenResponse"
  },
  "TrainingInput": {
    "properties": {
      "model_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Model Id"
      },
      "dataset_reference": {
        "type": "string",
        "maxLength": 500,
        "minLength": 3,
        "title": "Dataset Reference"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "dataset_reference"
    ],
    "title": "TrainingInput"
  },
  "TrainingJobView": {
    "properties": {
      "requested_by": {
        "type": "string",
        "format": "uuid",
        "title": "Requested By"
      },
      "model_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Model Id"
      },
      "status": {
        "type": "string",
        "title": "Status"
      },
      "dataset_reference": {
        "type": "string",
        "title": "Dataset Reference"
      },
      "message": {
        "type": "string",
        "title": "Message"
      },
      "id": {
        "type": "string",
        "format": "uuid",
        "title": "Id"
      },
      "created_at": {
        "type": "string",
        "format": "date-time",
        "title": "Created At"
      },
      "updated_at": {
        "type": "string",
        "format": "date-time",
        "title": "Updated At"
      },
      "version": {
        "type": "integer",
        "title": "Version"
      },
      "is_archived": {
        "type": "boolean",
        "title": "Is Archived"
      }
    },
    "type": "object",
    "required": [
      "requested_by",
      "status",
      "dataset_reference",
      "message",
      "id",
      "created_at",
      "updated_at",
      "version",
      "is_archived"
    ],
    "title": "TrainingJobView"
  },
  "UserStatusInput": {
    "properties": {
      "is_active": {
        "type": "boolean",
        "title": "Is Active"
      },
      "reason": {
        "type": "string",
        "maxLength": 1000,
        "minLength": 3,
        "title": "Reason"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "is_active",
      "reason"
    ],
    "title": "UserStatusInput"
  },
  "VerifiedRegistration": {
    "properties": {
      "user_id": {
        "type": "string",
        "format": "uuid",
        "title": "User Id"
      },
      "company_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Company Id"
      },
      "role": {
        "type": "string",
        "enum": [
          "company_admin",
          "branch_admin",
          "collector_admin",
          "collector_driver",
          "buyer_admin",
          "district_admin",
          "developer_admin",
          "org_manager",
          "org_viewer"
        ],
        "title": "Role"
      },
      "location_id": {
        "anyOf": [
          {
            "type": "string",
            "format": "uuid"
          },
          {
            "type": "null"
          }
        ],
        "title": "Location Id"
      },
      "email_verified": {
        "type": "boolean",
        "const": true,
        "title": "Email Verified"
      },
      "next_step": {
        "type": "string",
        "const": "sign_in",
        "title": "Next Step"
      }
    },
    "type": "object",
    "required": [
      "user_id",
      "company_id",
      "role",
      "location_id",
      "email_verified",
      "next_step"
    ],
    "title": "VerifiedRegistration"
  },
  "WasteType": {
    "type": "string",
    "enum": [
      "plastic",
      "organic",
      "paper",
      "metal",
      "glass",
      "ewaste",
      "hazardous",
      "unknown"
    ],
    "title": "WasteType"
  },
  "wastrica__modules__identity__signup_schemas__LocationInput": {
    "properties": {
      "country_code": {
        "type": "string",
        "pattern": "^[A-Z]{2}$",
        "title": "Country Code",
        "description": "ISO 3166-1 alpha-2, e.g. RW"
      },
      "district": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "District"
      },
      "sector": {
        "type": "string",
        "maxLength": 100,
        "minLength": 2,
        "title": "Sector"
      },
      "address": {
        "type": "string",
        "maxLength": 500,
        "minLength": 5,
        "title": "Address"
      },
      "contact_phone": {
        "type": "string",
        "pattern": "^\\+[1-9]\\d{7,14}$",
        "title": "Contact Phone",
        "description": "International phone, e.g. +250788123456"
      },
      "name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Name",
        "description": "Branch/site name, e.g. Kigali branch"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "country_code",
      "district",
      "sector",
      "address",
      "contact_phone",
      "name"
    ],
    "title": "LocationInput"
  },
  "wastrica__modules__organizations__routes__LocationInput": {
    "properties": {
      "name": {
        "type": "string",
        "maxLength": 255,
        "minLength": 2,
        "title": "Name"
      }
    },
    "additionalProperties": false,
    "type": "object",
    "required": [
      "name"
    ],
    "title": "LocationInput"
  }
} as const;
export const formNames = {
  "registration": "CompanyRegistration",
  "profile": "CompanyProfile",
  "location": "wastrica__modules__identity__signup_schemas__LocationInput",
  "otp": "OtpVerification",
  "acceptance": "InvitationAcceptance",
  "bin": "LocationBinInput",
  "device": "DeviceInput",
  "review": "ReviewInput",
  "invitation": "InvitationInput",
  "AccountInvitationInput": "AccountInvitationInput",
  "AlertDecision": "AlertDecision",
  "AreaInput": "AreaInput",
  "AreaInputUpdate": "AreaInputUpdate",
  "BinInput": "BinInput",
  "BusinessVerification": "BusinessVerification",
  "CollectionInput": "CollectionInput",
  "CollectionInputUpdate": "CollectionInputUpdate",
  "CollectionTransition": "CollectionTransition",
  "CompanyProfile": "CompanyProfile",
  "CompanyRegistration": "CompanyRegistration",
  "ContactInput": "ContactInput",
  "DeviceInput": "DeviceInput",
  "DeviceLogin": "DeviceLogin",
  "DistrictInput": "DistrictInput",
  "DistrictInputUpdate": "DistrictInputUpdate",
  "DriverAssignment": "DriverAssignment",
  "DriverCollectionTransition": "DriverCollectionTransition",
  "DriverInput": "DriverInput",
  "DriverInputUpdate": "DriverInputUpdate",
  "DriverInvitationInput": "DriverInvitationInput",
  "EventBatch": "EventBatch",
  "EventInput": "EventInput",
  "FeedbackInput": "FeedbackInput",
  "FeedbackInputUpdate": "FeedbackInputUpdate",
  "Heartbeat": "Heartbeat",
  "HoldInput": "HoldInput",
  "IncidentInput": "IncidentInput",
  "IncidentInputUpdate": "IncidentInputUpdate",
  "IncidentUpdate": "IncidentUpdate",
  "InquiryInput": "InquiryInput",
  "InquiryTransition": "InquiryTransition",
  "IntegrationInput": "IntegrationInput",
  "InvitationAcceptance": "InvitationAcceptance",
  "InvitationInput": "InvitationInput",
  "ListingInput": "ListingInput",
  "ListingInputUpdate": "ListingInputUpdate",
  "ListingTransition": "ListingTransition",
  "LocationBinInput": "LocationBinInput",
  "Login": "Login",
  "ManualSubmissionInput": "ManualSubmissionInput",
  "MembershipAcceptance": "MembershipAcceptance",
  "MessageInput": "MessageInput",
  "ModelInput": "ModelInput",
  "ModelInputUpdate": "ModelInputUpdate",
  "ObligationInput": "ObligationInput",
  "ObligationInputUpdate": "ObligationInputUpdate",
  "OfferInput": "OfferInput",
  "OrganizationInput": "OrganizationInput",
  "OtpVerification": "OtpVerification",
  "PasswordChangeInput": "PasswordChangeInput",
  "PasswordRecoveryInput": "PasswordRecoveryInput",
  "PasswordRecoveryVerification": "PasswordRecoveryVerification",
  "PayerInput": "PayerInput",
  "PayerInputUpdate": "PayerInputUpdate",
  "PayerLink": "PayerLink",
  "PaymentDecision": "PaymentDecision",
  "PaymentInput": "PaymentInput",
  "PersonalProfileInput": "PersonalProfileInput",
  "RatingInput": "RatingInput",
  "ReportInput": "ReportInput",
  "ReportedModelMetrics": "ReportedModelMetrics",
  "ReviewInput": "ReviewInput",
  "Revision": "Revision",
  "RouteInput": "RouteInput",
  "RouteInputUpdate": "RouteInputUpdate",
  "RouteStopInput": "RouteStopInput",
  "SandboxDecision": "SandboxDecision",
  "SavedSellerInput": "SavedSellerInput",
  "SavedSellerInputUpdate": "SavedSellerInputUpdate",
  "SettingsInput-Input": "SettingsInput-Input",
  "SettingsInput-Output": "SettingsInput-Output",
  "ShiftInput": "ShiftInput",
  "StaffInvitationInput": "StaffInvitationInput",
  "TrainingInput": "TrainingInput",
  "UserStatusInput": "UserStatusInput",
  "wastrica__modules__identity__signup_schemas__LocationInput": "wastrica__modules__identity__signup_schemas__LocationInput",
  "wastrica__modules__organizations__routes__LocationInput": "wastrica__modules__organizations__routes__LocationInput"
} as const;
export const operations = [
  {
    "path": "/v1/auth/current-user",
    "method": "GET",
    "schema": "",
    "summary": "Get the authenticated user's identity and branch scope",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/auth/company-registrations",
    "method": "POST",
    "schema": "CompanyRegistration",
    "summary": "Start company self-registration and email an OTP",
    "authenticated": false,
    "multipart": false
  },
  {
    "path": "/v1/auth/branch-admin-invitation-acceptances",
    "method": "POST",
    "schema": "InvitationAcceptance",
    "summary": "Begin invited branch-admin signup and email an OTP",
    "authenticated": false,
    "multipart": false
  },
  {
    "path": "/v1/auth/registrations/{registration_id}/email-otp/verifications",
    "method": "POST",
    "schema": "OtpVerification",
    "summary": "Verify signup OTP and create the company admin or invited branch admin",
    "authenticated": false,
    "multipart": false
  },
  {
    "path": "/v1/auth/registrations/{registration_id}/email-otp/resends",
    "method": "POST",
    "schema": "",
    "summary": "Send a replacement signup OTP; previous code becomes invalid",
    "authenticated": false,
    "multipart": false
  },
  {
    "path": "/v1/companies/current",
    "method": "GET",
    "schema": "",
    "summary": "Get the authenticated company's business profile",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/business-profile",
    "method": "PUT",
    "schema": "CompanyProfile",
    "summary": "Set the company's complete business profile",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/onboarding",
    "method": "GET",
    "schema": "",
    "summary": "Get company onboarding progress and required next step",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/locations",
    "method": "POST",
    "schema": "wastrica__modules__identity__signup_schemas__LocationInput",
    "summary": "Add another branch/location to the company",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/locations",
    "method": "GET",
    "schema": "",
    "summary": "List company locations visible to the current administrator",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/onboarding/locations",
    "method": "POST",
    "schema": "wastrica__modules__identity__signup_schemas__LocationInput",
    "summary": "Add a company branch/location during onboarding",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/onboarding/completion",
    "method": "POST",
    "schema": "",
    "summary": "Complete onboarding after business details and at least one addressed location exist",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/locations/{location_id}/bins",
    "method": "POST",
    "schema": "LocationBinInput",
    "summary": "Add a bin to a specific company location",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/locations/{location_id}/bins",
    "method": "GET",
    "schema": "",
    "summary": "List bins belonging to a specific company location",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/locations/{location_id}/branch-admin-invitations",
    "method": "POST",
    "schema": "InvitationInput",
    "summary": "Email a single-use invitation for an administrator of this branch",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/branch-admin-invitations",
    "method": "GET",
    "schema": "",
    "summary": "List branch-admin invitations issued by this company",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/branch-admin-invitations/{invitation_id}/revocation",
    "method": "POST",
    "schema": "",
    "summary": "Revoke an unaccepted branch-admin invitation",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/bins",
    "method": "GET",
    "schema": "",
    "summary": "List bins across the company's accessible locations",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/devices",
    "method": "POST",
    "schema": "DeviceInput",
    "summary": "Provision a device against an accessible company bin",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/devices",
    "method": "GET",
    "schema": "",
    "summary": "List devices in accessible company locations",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/devices/{device_id}/revocation",
    "method": "POST",
    "schema": "",
    "summary": "Revoke device access to Wastrica",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/waste-events",
    "method": "GET",
    "schema": "",
    "summary": "List waste deposits in accessible company locations",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/analytics/waste-summary",
    "method": "GET",
    "schema": "",
    "summary": "Summarize waste for the company's accessible branches and chosen period",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/reports/waste-summary.csv",
    "method": "GET",
    "schema": "",
    "summary": "Download the accessible branches' operational waste summary as CSV",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/waste-events/{event_id}/classification-reviews",
    "method": "POST",
    "schema": "ReviewInput",
    "summary": "Review a waste classification while preserving the original measurement",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/businesses",
    "method": "GET",
    "schema": "",
    "summary": "Businesses",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/businesses/{organization_id}/verification-decisions",
    "method": "POST",
    "schema": "BusinessVerification",
    "summary": "Verify Business",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/businesses/{organization_id}",
    "method": "GET",
    "schema": "",
    "summary": "Business Detail",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/businesses/{organization_id}/sandbox-decisions",
    "method": "POST",
    "schema": "SandboxDecision",
    "summary": "Sandbox Decision",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/businesses/{organization_id}/availability-changes",
    "method": "POST",
    "schema": "UserStatusInput",
    "summary": "Business Availability",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/users",
    "method": "GET",
    "schema": "",
    "summary": "Users",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/team-members",
    "method": "GET",
    "schema": "",
    "summary": "Team",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/users/{user_id}/availability-changes",
    "method": "POST",
    "schema": "UserStatusInput",
    "summary": "User Availability",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/account-invitations",
    "method": "GET",
    "schema": "",
    "summary": "Account Invitations",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/account-invitations",
    "method": "POST",
    "schema": "AccountInvitationInput",
    "summary": "Invite Account",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/account-invitations/{invitation_id}/revocation",
    "method": "POST",
    "schema": "",
    "summary": "Revoke Account Invitation",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/auth/account-invitation-acceptances",
    "method": "POST",
    "schema": "MembershipAcceptance",
    "summary": "Accept Account Invitation",
    "authenticated": false,
    "multipart": false
  },
  {
    "path": "/v1/auth/current-user/password-changes",
    "method": "POST",
    "schema": "PasswordChangeInput",
    "summary": "Change Password",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/public/contact-messages",
    "method": "POST",
    "schema": "ContactInput",
    "summary": "Contact",
    "authenticated": false,
    "multipart": false
  },
  {
    "path": "/v1/platform/contact-messages",
    "method": "GET",
    "schema": "",
    "summary": "Contact Messages",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/contact-messages/{message_id}/acknowledgements",
    "method": "POST",
    "schema": "",
    "summary": "Acknowledge Contact",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/audit-records",
    "method": "GET",
    "schema": "",
    "summary": "Audits",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/auth/current-user/profile",
    "method": "PUT",
    "schema": "PersonalProfileInput",
    "summary": "Personal Profile",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/team-members/{user_id}/availability-changes",
    "method": "POST",
    "schema": "UserStatusInput",
    "summary": "Team Availability",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/staff-invitations",
    "method": "GET",
    "schema": "",
    "summary": "Staff Invitations",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/staff-invitations",
    "method": "POST",
    "schema": "StaffInvitationInput",
    "summary": "Invite Staff",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/staff-invitations/{invitation_id}/revocation",
    "method": "POST",
    "schema": "",
    "summary": "Revoke Staff Invitation",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/drivers/{driver_id}/account-invitations",
    "method": "POST",
    "schema": "DriverInvitationInput",
    "summary": "Invite Driver",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/driver-invitations",
    "method": "GET",
    "schema": "",
    "summary": "Driver Invitations",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/driver-invitations/{invitation_id}/revocation",
    "method": "POST",
    "schema": "",
    "summary": "Revoke Driver Invitation",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/billing/current/payments",
    "method": "GET",
    "schema": "",
    "summary": "Payments",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/current/orders/{order_id}/payments",
    "method": "POST",
    "schema": "PaymentInput",
    "summary": "Submit Order Payment",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/payers/{payer_id}/payments",
    "method": "POST",
    "schema": "PaymentInput",
    "summary": "Record District Payment",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/billing/current/payments/{payment_id}/verification-decisions",
    "method": "POST",
    "schema": "PaymentDecision",
    "summary": "Payment Decision",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/payer-balances",
    "method": "GET",
    "schema": "",
    "summary": "Payer Balances",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/payers/{payer_id}/hold-decisions",
    "method": "POST",
    "schema": "HoldInput",
    "summary": "Payer Hold",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/alerts",
    "method": "GET",
    "schema": "",
    "summary": "Alerts",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/alerts",
    "method": "GET",
    "schema": "",
    "summary": "Alerts",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/alerts/{alert_id}/status-changes",
    "method": "POST",
    "schema": "AlertDecision",
    "summary": "Alert Decision",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/alerts/{alert_id}/status-changes",
    "method": "POST",
    "schema": "AlertDecision",
    "summary": "Alert Decision",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/incidents/{incident_id}/status-changes",
    "method": "POST",
    "schema": "IncidentUpdate",
    "summary": "Update Incident",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/training-jobs",
    "method": "GET",
    "schema": "",
    "summary": "Training Jobs",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/training-jobs",
    "method": "POST",
    "schema": "TrainingInput",
    "summary": "Request Training",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/model-versions/{model_id}/production-designations",
    "method": "POST",
    "schema": "Revision",
    "summary": "Designate Model",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/classification-events",
    "method": "GET",
    "schema": "",
    "summary": "Classifications",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/classification-events/{event_id}/human-labels",
    "method": "POST",
    "schema": "ReviewInput",
    "summary": "Human Label",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/feedback-cases",
    "method": "GET",
    "schema": "",
    "summary": "Feedback",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/feedback-cases/{feedback_id}/resolution",
    "method": "POST",
    "schema": "Revision",
    "summary": "Resolve Feedback",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/request-metrics",
    "method": "GET",
    "schema": "",
    "summary": "Request Metrics",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/service-status",
    "method": "GET",
    "schema": "",
    "summary": "Service Status",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/integrations",
    "method": "GET",
    "schema": "",
    "summary": "Integrations",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/integrations/{name}",
    "method": "PUT",
    "schema": "IntegrationInput",
    "summary": "Configure Integration",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/integrations/{name}/connection-tests",
    "method": "POST",
    "schema": "",
    "summary": "Test Integration",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/files",
    "method": "POST",
    "schema": "",
    "summary": "Upload",
    "authenticated": true,
    "multipart": true
  },
  {
    "path": "/v1/files",
    "method": "GET",
    "schema": "",
    "summary": "Files",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/files/{file_id}/content",
    "method": "GET",
    "schema": "",
    "summary": "Content",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/sellers",
    "method": "GET",
    "schema": "",
    "summary": "Sellers",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/sellers/{seller_id}",
    "method": "GET",
    "schema": "",
    "summary": "Seller",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/bins",
    "method": "GET",
    "schema": "",
    "summary": "Platform Bins",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/businesses",
    "method": "GET",
    "schema": "",
    "summary": "District Businesses",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/bins",
    "method": "GET",
    "schema": "",
    "summary": "District Bins",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/driver/current/profile",
    "method": "GET",
    "schema": "",
    "summary": "Profile",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/driver/current/collections",
    "method": "GET",
    "schema": "",
    "summary": "Collections",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/driver/current/collections/{collection_id}",
    "method": "GET",
    "schema": "",
    "summary": "Collection",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/driver/current/collections/{collection_id}/status-changes",
    "method": "POST",
    "schema": "DriverCollectionTransition",
    "summary": "Report Status",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/current/listings/{listing_id}/status-changes",
    "method": "POST",
    "schema": "ListingTransition",
    "summary": "Listing Status",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/current/inquiries",
    "method": "GET",
    "schema": "",
    "summary": "Inquiries",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/current/inquiries",
    "method": "POST",
    "schema": "InquiryInput",
    "summary": "Create Inquiry",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/current/inquiries/{inquiry_id}/messages",
    "method": "GET",
    "schema": "",
    "summary": "Messages",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/current/inquiries/{inquiry_id}/messages",
    "method": "POST",
    "schema": "MessageInput",
    "summary": "Send Message",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/current/inquiries/{inquiry_id}/counter-offers",
    "method": "POST",
    "schema": "OfferInput",
    "summary": "Counter Offer",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/current/inquiries/{inquiry_id}/status-changes",
    "method": "POST",
    "schema": "InquiryTransition",
    "summary": "Decide Inquiry",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/current/orders",
    "method": "GET",
    "schema": "",
    "summary": "Orders",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/current/orders/{order_id}/completion",
    "method": "POST",
    "schema": "Revision",
    "summary": "Complete Order",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/current/orders/{order_id}/ratings",
    "method": "POST",
    "schema": "RatingInput",
    "summary": "Rate Order",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/collections",
    "method": "GET",
    "schema": "",
    "summary": "Collections",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/collections",
    "method": "GET",
    "schema": "",
    "summary": "Collections",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/collections",
    "method": "GET",
    "schema": "",
    "summary": "Collections",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/collections/{collection_id}/status-changes",
    "method": "POST",
    "schema": "CollectionTransition",
    "summary": "Collection Status",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/collections/{collection_id}/status-changes",
    "method": "POST",
    "schema": "CollectionTransition",
    "summary": "Collection Status",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/collections/{collection_id}/driver-assignments",
    "method": "POST",
    "schema": "DriverAssignment",
    "summary": "Assign Driver",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/collections/{collection_id}/payer-links",
    "method": "POST",
    "schema": "PayerLink",
    "summary": "Link Payer",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/routes/{route_id}/stop-optimizations",
    "method": "POST",
    "schema": "Revision",
    "summary": "Optimize Route",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/portals/current",
    "method": "GET",
    "schema": "",
    "summary": "Context",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/reference/districts",
    "method": "GET",
    "schema": "",
    "summary": "Reference Districts",
    "authenticated": false,
    "multipart": false
  },
  {
    "path": "/v1/portals/current/catalog",
    "method": "GET",
    "schema": "",
    "summary": "Catalog",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/settings/current",
    "method": "GET",
    "schema": "",
    "summary": "Settings",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/settings/current",
    "method": "PUT",
    "schema": "SettingsInput-Input",
    "summary": "Update Settings",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/notifications/current",
    "method": "GET",
    "schema": "",
    "summary": "Notifications",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/notifications/current/{notification_id}/acknowledgements",
    "method": "POST",
    "schema": "",
    "summary": "Acknowledge",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/notifications/current/acknowledgements",
    "method": "POST",
    "schema": "",
    "summary": "Acknowledge All",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/auth/password-recovery-requests",
    "method": "POST",
    "schema": "PasswordRecoveryInput",
    "summary": "Request Recovery",
    "authenticated": false,
    "multipart": false
  },
  {
    "path": "/v1/auth/password-recovery-verifications",
    "method": "POST",
    "schema": "PasswordRecoveryVerification",
    "summary": "Verify Recovery",
    "authenticated": false,
    "multipart": false
  },
  {
    "path": "/v1/reports/current",
    "method": "GET",
    "schema": "",
    "summary": "Reports",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/reports/current",
    "method": "POST",
    "schema": "ReportInput",
    "summary": "Generate",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/reports/current/{report_id}/content",
    "method": "GET",
    "schema": "",
    "summary": "Download",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/reports/current/{report_id}/manual-submissions",
    "method": "POST",
    "schema": "ManualSubmissionInput",
    "summary": "Record Submission",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/districts",
    "method": "GET",
    "schema": "",
    "summary": "List district",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/districts",
    "method": "POST",
    "schema": "DistrictInput",
    "summary": "Create district",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/districts/{record_id}",
    "method": "GET",
    "schema": "",
    "summary": "Detail district",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/districts/{record_id}",
    "method": "PUT",
    "schema": "DistrictInputUpdate",
    "summary": "Update district",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/districts/{record_id}/archival",
    "method": "POST",
    "schema": "Revision",
    "summary": "Archive district",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/service-areas",
    "method": "GET",
    "schema": "",
    "summary": "List service area",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/service-areas",
    "method": "POST",
    "schema": "AreaInput",
    "summary": "Create service area",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/service-areas/{record_id}",
    "method": "GET",
    "schema": "",
    "summary": "Detail service area",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/service-areas/{record_id}",
    "method": "PUT",
    "schema": "AreaInputUpdate",
    "summary": "Update service area",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/platform/service-areas/{record_id}/archival",
    "method": "POST",
    "schema": "Revision",
    "summary": "Archive service area",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/service-areas",
    "method": "GET",
    "schema": "",
    "summary": "List service area",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/service-areas",
    "method": "POST",
    "schema": "AreaInput",
    "summary": "Create service area",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/service-areas/{record_id}",
    "method": "GET",
    "schema": "",
    "summary": "Detail service area",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/service-areas/{record_id}",
    "method": "PUT",
    "schema": "AreaInputUpdate",
    "summary": "Update service area",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/service-areas/{record_id}/archival",
    "method": "POST",
    "schema": "Revision",
    "summary": "Archive service area",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/drivers",
    "method": "GET",
    "schema": "",
    "summary": "List driver",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/drivers",
    "method": "POST",
    "schema": "DriverInput",
    "summary": "Create driver",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/drivers/{record_id}",
    "method": "GET",
    "schema": "",
    "summary": "Detail driver",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/drivers/{record_id}",
    "method": "PUT",
    "schema": "DriverInputUpdate",
    "summary": "Update driver",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/drivers/{record_id}/archival",
    "method": "POST",
    "schema": "Revision",
    "summary": "Archive driver",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/routes",
    "method": "GET",
    "schema": "",
    "summary": "List collection route",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/routes",
    "method": "POST",
    "schema": "RouteInput",
    "summary": "Create collection route",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/routes/{record_id}",
    "method": "GET",
    "schema": "",
    "summary": "Detail collection route",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/routes/{record_id}",
    "method": "PUT",
    "schema": "RouteInputUpdate",
    "summary": "Update collection route",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/routes/{record_id}/archival",
    "method": "POST",
    "schema": "Revision",
    "summary": "Archive collection route",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/collections",
    "method": "GET",
    "schema": "",
    "summary": "List collection",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/collections",
    "method": "POST",
    "schema": "CollectionInput",
    "summary": "Create collection",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/collections/{record_id}",
    "method": "GET",
    "schema": "",
    "summary": "Detail collection",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/collections/{record_id}",
    "method": "PUT",
    "schema": "CollectionInputUpdate",
    "summary": "Update collection",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/collector/current/collections/{record_id}/archival",
    "method": "POST",
    "schema": "Revision",
    "summary": "Archive collection",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/payers",
    "method": "GET",
    "schema": "",
    "summary": "List payer",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/payers",
    "method": "POST",
    "schema": "PayerInput",
    "summary": "Create payer",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/payers/{record_id}",
    "method": "GET",
    "schema": "",
    "summary": "Detail payer",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/payers/{record_id}",
    "method": "PUT",
    "schema": "PayerInputUpdate",
    "summary": "Update payer",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/district/current/payers/{record_id}/archival",
    "method": "POST",
    "schema": "Revision",
    "summary": "Archive payer",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/current/listings",
    "method": "GET",
    "schema": "",
    "summary": "List waste listing",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/current/listings",
    "method": "POST",
    "schema": "ListingInput",
    "summary": "Create waste listing",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/current/listings/{record_id}",
    "method": "GET",
    "schema": "",
    "summary": "Detail waste listing",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/current/listings/{record_id}",
    "method": "PUT",
    "schema": "ListingInputUpdate",
    "summary": "Update waste listing",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/marketplace/current/listings/{record_id}/archival",
    "method": "POST",
    "schema": "Revision",
    "summary": "Archive waste listing",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/feedback-cases",
    "method": "GET",
    "schema": "",
    "summary": "List classification feedback",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/feedback-cases",
    "method": "POST",
    "schema": "FeedbackInput",
    "summary": "Create classification feedback",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/feedback-cases/{record_id}",
    "method": "GET",
    "schema": "",
    "summary": "Detail classification feedback",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/feedback-cases/{record_id}",
    "method": "PUT",
    "schema": "FeedbackInputUpdate",
    "summary": "Update classification feedback",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/feedback-cases/{record_id}/archival",
    "method": "POST",
    "schema": "Revision",
    "summary": "Archive classification feedback",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/incidents",
    "method": "GET",
    "schema": "",
    "summary": "List service incident",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/incidents",
    "method": "POST",
    "schema": "IncidentInput",
    "summary": "Create service incident",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/incidents/{record_id}",
    "method": "GET",
    "schema": "",
    "summary": "Detail service incident",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/incidents/{record_id}",
    "method": "PUT",
    "schema": "IncidentInputUpdate",
    "summary": "Update service incident",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/incidents/{record_id}/archival",
    "method": "POST",
    "schema": "Revision",
    "summary": "Archive service incident",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/model-versions",
    "method": "GET",
    "schema": "",
    "summary": "List model registry version",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/model-versions",
    "method": "POST",
    "schema": "ModelInput",
    "summary": "Create model registry version",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/model-versions/{record_id}",
    "method": "GET",
    "schema": "",
    "summary": "Detail model registry version",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/model-versions/{record_id}",
    "method": "PUT",
    "schema": "ModelInputUpdate",
    "summary": "Update model registry version",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/developer/model-versions/{record_id}/archival",
    "method": "POST",
    "schema": "Revision",
    "summary": "Archive model registry version",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/compliance-obligations",
    "method": "GET",
    "schema": "",
    "summary": "List internal compliance requirement",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/compliance-obligations",
    "method": "POST",
    "schema": "ObligationInput",
    "summary": "Create internal compliance requirement",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/compliance-obligations/{record_id}",
    "method": "GET",
    "schema": "",
    "summary": "Detail internal compliance requirement",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/compliance-obligations/{record_id}",
    "method": "PUT",
    "schema": "ObligationInputUpdate",
    "summary": "Update internal compliance requirement",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/companies/current/compliance-obligations/{record_id}/archival",
    "method": "POST",
    "schema": "Revision",
    "summary": "Archive internal compliance requirement",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/buyer/current/saved-sellers",
    "method": "GET",
    "schema": "",
    "summary": "List saved seller",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/buyer/current/saved-sellers",
    "method": "POST",
    "schema": "SavedSellerInput",
    "summary": "Create saved seller",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/buyer/current/saved-sellers/{record_id}",
    "method": "GET",
    "schema": "",
    "summary": "Detail saved seller",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/buyer/current/saved-sellers/{record_id}",
    "method": "PUT",
    "schema": "SavedSellerInputUpdate",
    "summary": "Update saved seller",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/v1/buyer/current/saved-sellers/{record_id}/archival",
    "method": "POST",
    "schema": "Revision",
    "summary": "Archive saved seller",
    "authenticated": true,
    "multipart": false
  },
  {
    "path": "/health/live",
    "method": "GET",
    "schema": "",
    "summary": "Live",
    "authenticated": false,
    "multipart": false
  },
  {
    "path": "/health/ready",
    "method": "GET",
    "schema": "",
    "summary": "Ready",
    "authenticated": false,
    "multipart": false
  }
] as const;
