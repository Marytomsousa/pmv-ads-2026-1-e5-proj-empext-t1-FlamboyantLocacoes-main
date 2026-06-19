from pydantic import BaseModel


class OwnerDashboardSummary(BaseModel):
    owner_name: str
    properties_count: int
    bookings_this_month: int
    future_bookings: int
    monthly_revenue: float


class CustomerDashboardSummary(BaseModel):
    customer_name: str
    upcoming_bookings: int
    past_bookings: int
