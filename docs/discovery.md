# Lisha Agrovet — Project Discovery Document

## 1. Business Overview

**Business name:** Lisha Agrovet  
**Official start:** October 2026  
**Location:** Tala, Machakos County, Kenya  
**Meaning of Lisha:** Nourish / Feed

Lisha Agrovet focuses on agricultural and livestock supplies, veterinary support and farmer education.

The business values excellent customer service, care, trust and helping farmers improve their agricultural practices.

### Business goals

- Expand the business's reach beyond walk-in customers.
- Make products easier to discover and purchase.
- Improve customer communication and service.
- Support farmers through professional veterinary and agricultural services.
- Improve inventory and sales management.
- Introduce digital systems that can support future business growth.

## 2. Business Focus and Customers

The business mainly focuses on:

- Poultry — approximately 70%.
- Dairy — approximately 10%.
- Pigs.
- Goats and sheep.
- Other livestock.
- Crop farming.
- Agricultural tools and equipment.

The remaining business focus has not yet been quantified.

### Customer communication channels

Current channels include:

- Walk-in customers.
- Telephone calls.
- TikTok and social media.
- Boda-boda delivery arrangements.
- Farm visits.

A designated social media personnel will manage social media communication.

### Common customer questions

Customers frequently ask:
- Where do products come from?
- Are the products good quality?
- Can the products be relied upon to work?

The platform should provide clear product information, product-origin details where available, quality information and customer support.

## 3. Products and Online Shop

### Main product categories

- Seeds.
- Fertilizers.
- Insecticides and crop protection products.
- Animal feeds.
- Animal health products.
- Livestock supplies.
- Farm tools and equipment.

Seeds, fertilizers and insecticides are among the products reported as best-selling.

### Product information

Each product should support:

- Product name.
- Description.
- Category.
- Product image.
- Brand or supplier, where applicable.
- Buying price.
- Selling price.
- Available stock.
- Quantity sold.
- Profit information.
- Individual low-stock threshold.
- Product availability status.

All buying prices, selling prices and stock quantities must be editable by authorised administrators.

### Pricing

Prices are currently relatively stable because the business is new.

Prices may change in approximately 4–5 months. Factors affecting prices include market conditions, government policies and seasonal demand.

The platform must allow administrators to update prices without changing source code.

### Inventory management

Current stock monitoring is manual.

The client wants automated low-stock notifications.

Each product must have its own configurable low-stock threshold. The initial example of 50 units is not a universal fixed value.

The system should support:
- Stock additions.
- Stock deductions.
- Stock adjustments.
- Sales-related stock updates.
- Low-stock notifications.
- Stock movement history.

## 4. Orders and Delivery

Customers should be able to:
- Browse products.
- Search and filter products.
- Add products to a cart.
- Place orders.
- Select an available fulfilment option.
- View order status.
- View payment status.

### Delivery

Lisha Agrovet has access to a boda-boda rider.

Delivery availability and charges depend on the customer's location.

Delivery charges should be configurable and should not be permanently hardcoded.

The business may also offer collection arrangements.

Exact delivery areas and pricing rules are to be confirmed.

## 5. Payments and M-PESA Integration

The client identified the following payment methods:

- M-PESA app.
- M-PESA SIM Toolkit.
- Cash.

### Online M-PESA payment requirement

The website should integrate with Safaricom M-PESA Daraja.

Expected payment workflow:

1. Customer places an order.
2. The backend creates an order with a pending payment status.
3. The customer initiates an M-PESA payment request.
4. The customer receives an STK Push prompt and enters their PIN.
5. M-PESA processes the payment.
6. Safaricom sends a payment callback to the backend.
7. The backend verifies the callback and payment details.
8. The payment record is updated.
9. The corresponding order is automatically marked as PAID after successful verification.
10. The updated payment status is visible to both the customer and administrator.

### Payment status requirements

The system should support:
- Pending.
- Paid.
- Failed.
- Cancelled.

A payment must never be marked as paid merely because an STK Push request was initiated or the frontend displays a success message.

The backend must verify successful payment callbacks, including the transaction reference and amount.

Duplicate callbacks must not result in duplicate payments or repeated stock deductions.

Cash payments should be recorded and confirmed through an authorised administrative process.

### Future payment improvements

Payment architecture should allow future changes and additional payment methods without rebuilding the order system.

## 6. Veterinary Services and Bookings

### Services described by the client

**Poultry**
- Vaccination programmes beginning from day 7.
- Treatment of infections.
- General treatment.

**Goats and sheep**
- Regular deworming, approximately every 2–3 months.
- General treatment.
- Multivitamin support.

### Veterinary booking information

The booking process should collect:

- Customer name.
- Contact information.
- Farm location.
- Type of animal.
- Animal condition or symptoms.
- Whether the farmer already has a vet.
- Date of the last veterinary visit.
- Grazing or animal-management information.
- Preferred appointment date and time.

### Farm visit workflow

The client described the following process:

1. Customer contacts the business.
2. The animal's condition is checked promptly.
3. Transportation is arranged where necessary.
4. An approximate three-day rest period may be allowed to reduce transport stress.
5. The animal is reassessed and appropriate recovery support is provided.

The exact treatment and care plan must be determined by the veterinary professional.

### Charges

Veterinary visit and professional service charges are not yet finalised.

The system must allow authorised administrators to edit service prices and additional charges.

The client indicated that some solo professional visits may cost below KSh 1,000, depending on the circumstances. Extension education and visit duration may affect the final cost.

Do not publish this as a universal fixed price.

## 7. Farmer Training and Education

### Livestock training topics

- Disease control.
- Biosecurity.
- Animal housing and construction.
- Feeding.
- Deworming.

### Crop farming training topics

- Seed selection.
- Nursery preparation.
- Transplanting.
- Insecticide and pesticide application.
- Fertilizer use through harvesting.

### Training arrangements

The client plans to organise three training groups.

Each group is expected to have approximately 20–30 participants as a minimum.

Training locations will be agreed upon with participants.

### Training management requirements

The platform should support:
- Training announcements.
- Training topics and descriptions.
- Registration.
- Group capacity.
- Participant records.
- Training schedules.
- Training locations.
- Registration status.

Training announcements should be sent through SMS and email.

## 8. Admin Dashboard

The client wants a useful daily business overview.

### Dashboard information

- Daily business overview.
- Opening status.
- Business location.
- Sales information.
- Transaction times.
- New products.
- Stock levels.
- Low-stock alerts.
- Educational reminders.
- Customer questions.
- Customer suggestions.

### Product and financial management

The dashboard should show:

- Product buying price.
- Product selling price.
- Quantity sold.
- Available stock.
- Profit per product.
- Profit margin.
- Sales performance.

Profit calculations should use actual recorded purchase and selling prices.

Financial information such as buying prices and profit should only be accessible to authorised administrators.

### Administrative controls

Administrators should be able to:
- Add products.
- Edit products.
- Update prices.
- Update stock.
- Configure individual stock thresholds.
- Manage orders.
- Confirm cash payments.
- View payment records.
- Manage bookings.
- Manage training.
- Update business information.
- Manage customer questions and feedback.

## 9. Future POS Compatibility

The business is considering a POS system around December.

The website should be designed so it can support future POS integration.

The architecture should keep the following records organised:
- Products.
- Inventory.
- Stock movements.
- Sales.
- Orders.
- Payments.
- Transaction references.

The POS system has not yet been confirmed as installed or selected.

The implementation should avoid tightly coupling inventory and sales logic to one specific checkout method.

## 10. Receipts and Tax Compliance

The client wants receipts with QR codes and VAT information for KRA purposes.

The exact KRA requirements and existing business registration arrangements are not yet confirmed.

Before implementing this feature, the project team must ask the client about:
- Existing KRA/eTIMS registration.
- Current receipt-generation arrangements.
- Required tax information.
- Applicable integration requirements.

A QR code alone must not be represented as proof of KRA tax compliance.

## 11. Customer Feedback and Q&A

The platform should provide interactive customer engagement.

Requirements:
- Customer feedback.
- Questions and answers.
- Customer suggestions.
- Administrative responses.
- Content moderation.
- Filtering of content that violates community guidelines.

A designated social media personnel will manage social media channels.

Website moderation responsibilities and administrator permissions should be confirmed before implementation.

## 12. Company Profile and Professionals

The website should include a company profile that communicates the Lisha Agrovet brand, services and professional expertise.

The profile may feature:
- Veterinary specialists.
- Agronomists.
- Other relevant professionals.

Temporary sample profiles may be used during development.

All sample names, photographs, qualifications and biographies must be clearly labelled as demonstration content and replaced with verified details supplied or approved by the client.

## 13. Business Working Hours

Monday to Saturday: 7:30 AM – 7:00 PM.

Sunday working hours have not yet been confirmed.

These hours should be editable by an authorised administrator.

## 14. Outstanding Client Confirmations

The following information remains to be confirmed:

1. Exact delivery coverage areas and delivery pricing.
2. Final veterinary service charges.
3. Training dates, schedules and confirmed locations.
4. Actual product catalogue, suppliers, photographs and prices.
5. Sunday operating arrangements.
6. KRA/eTIMS registration and receipt requirements.
7. Approved professional names, qualifications, photographs and biographies.
8. Future POS provider and integration requirements.
9. Detailed customer feedback moderation rules.
10. Final administrative roles and permissions.

## 15. Development Principles

The platform should be:

- Mobile-friendly and responsive.
- Easy for customers to use.
- Easy for administrators to manage.
- Secure, especially around payments and customer information.
- Designed for future integration with POS systems.
- Configurable rather than dependent on hardcoded business prices.
- Built with clear separation between customer-facing and administrative features.

All sample data must be clearly identified and must not be presented as verified business information.

## 16. Project Scope Summary

The platform combines:

1. Public business website.
2. Online agricultural and livestock shop.
3. Shopping cart and order management.
4. M-PESA payment integration.
5. Cash payment recording.
6. Delivery and collection management.
7. Inventory and low-stock management.
8. Sales and profit reporting.
9. Veterinary bookings.
10. Farmer training registration.
11. Customer feedback and Q&A.
12. Company profile and professional information.
13. Administrative dashboard.
14. Future POS integration readiness.

**Discovery status:** Updated using the client's interview responses and subsequent clarifications. Outstanding items must be confirmed before the relevant features are finalised.
