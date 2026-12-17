-- =============================================================================
-- HAVENTRA Migration 0007: Complete Explicit RLS & Operational Refinements
-- Non-destructive forward migration completing INSERT/UPDATE/DELETE policies
-- =============================================================================

-- Explicit admin/service policies on financial & booking sub-tables
create policy "booking_items_admin_manage"
  on public.booking_items for delete to authenticated
  using (public.current_user_role() = 'admin');

create policy "booking_status_history_insert"
  on public.booking_status_history for insert to authenticated
  with check (
    changed_by = auth.uid()
    and exists (
      select 1 from public.bookings b
      left join public.vendors v on v.id = b.vendor_id
      where b.id = booking_status_history.booking_id
        and (b.customer_id = auth.uid() or v.owner_id = auth.uid() or public.has_staff_permission('can_manage_bookings'))
    )
  );

create policy "payments_admin_manage"
  on public.payments for update to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "refunds_insert_customer_or_admin"
  on public.refunds for insert to authenticated
  with check (
    exists (
      select 1 from public.bookings b
      where b.id = refunds.booking_id and b.customer_id = auth.uid()
    )
    or public.current_user_role() = 'admin'
  );

create policy "refunds_update_admin"
  on public.refunds for update to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "commissions_update_admin"
  on public.commissions for update to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "subscriptions_insert_admin_or_owner"
  on public.subscriptions for insert to authenticated
  with check (
    public.current_user_role() = 'admin'
    or (
      plan_code = 'free_starter'
      and price_inr = 0
      and exists (select 1 from public.vendors v where v.id = subscriptions.vendor_id and v.owner_id = auth.uid())
    )
  );

create policy "subscriptions_update_admin"
  on public.subscriptions for update to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "reviews_delete_owner_or_admin"
  on public.reviews for delete to authenticated
  using (customer_id = auth.uid() or public.current_user_role() = 'admin');

create policy "support_tickets_delete_admin"
  on public.support_tickets for delete to authenticated
  using (public.current_user_role() = 'admin');

-- Track explicit SMS OTP enforcement setting (default strict true)
insert into public.platform_settings (key, value)
values ('require_mobile_otp_for_booking', 'true'::jsonb)
on conflict (key) do nothing;
