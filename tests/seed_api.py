"""Fixtures for the isolated Docker browser test database, never production."""
import os
from datetime import date
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.engine import make_url

from wastrica.core.security import hash_password
from wastrica.db.models import Organization, User, now_utc
from wastrica.db.platform_models import Customer
from wastrica.db.session import SessionLocal

if os.environ.get("APP_ENV") != "test" or not (make_url(os.environ["DATABASE_URL"]).database or "").endswith("_test"):
    raise SystemExit("Browser fixtures require APP_ENV=test and a dedicated *_test database")

password_hash = hash_password("Browser-integration-2026!")
with SessionLocal.begin() as db:
    for portal, role, kind in [("admin", "platform_admin", None), ("developer", "developer_admin", None), ("organization", "company_admin", "generator"), ("company", "collector_admin", "collector"), ("buyer", "buyer_admin", "buyer")]:
        email = "smoke-" + portal + "@integration.example"
        if db.scalar(select(User.id).where(User.email == email)):
            continue
        organization = None
        if kind:
            organization = Organization(name="Browser " + portal, kind=kind, business_type="other", verification_status="verified", country_code="RW", district="Gasabo", sector="Remera", address="Local integration test street", contact_email=email, contact_phone="+250788123456", is_sandbox=False)
            db.add(organization)
            db.flush()
        db.add(User(email=email, password_hash=password_hash, role=role, organization_id=organization.id if organization else None, full_name="Browser " + portal.title(), phone="+250788123456", email_verified_at=now_utc()))
    # The collector bills the smoke organization every month, so both portals have bills to show.
    collector = db.scalar(select(User.organization_id).where(User.email == "smoke-company@integration.example"))
    business = db.scalar(select(User.organization_id).where(User.email == "smoke-organization@integration.example"))
    if not db.scalar(select(Customer.id).where(Customer.business_id == business)):
        db.add(Customer(organization_id=collector, customer_type="business", business_id=business, name="Browser organization", category="Hospitality", phone="+250788123456", email="smoke-organization@integration.example", district="Gasabo", sector="Remera", address="Local integration test street", monthly_fee=Decimal("20000"), currency="RWF", billing_start=date.today().replace(day=1)))
print("Created isolated browser test accounts")
