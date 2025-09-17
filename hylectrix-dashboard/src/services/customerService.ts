/**
 * Customer service for ThingsBoard customer management operations
 */

import { BaseApiService } from './apiService';
import type { PageLink, PageData } from './apiService';
import { HttpClient } from './httpClient';

export interface Customer {
  id: {
    id: string;
    entityType: string;
  };
  tenantId: {
    id: string;
    entityType: string;
  };
  title: string;
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  address2?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  additionalInfo?: Record<string, any>;
  createdTime: number;
}

export interface CustomerService {
  getCustomers(pageLink: PageLink): Promise<PageData<Customer>>;
  getCustomer(customerId: string): Promise<Customer>;
  saveCustomer(customer: Customer): Promise<Customer>;
  deleteCustomer(customerId: string): Promise<void>;
}

/**
 * Customer service implementation
 */
export class CustomerServiceImpl extends BaseApiService implements CustomerService {
  constructor(httpClient: HttpClient) {
    super(httpClient, '/api');
  }

  /**
   * Get customers with pagination
   */
  async getCustomers(pageLink: PageLink): Promise<PageData<Customer>> {
    return this.getPage<Customer>('/customers', pageLink);
  }

  /**
   * Get customer by ID
   */
  async getCustomer(customerId: string): Promise<Customer> {
    return this.get<Customer>(`/customer/${customerId}`);
  }

  /**
   * Save customer (create or update)
   */
  async saveCustomer(customer: Customer): Promise<Customer> {
    return this.post<Customer>('/customer', customer);
  }

  /**
   * Delete customer by ID
   */
  async deleteCustomer(customerId: string): Promise<void> {
    return this.delete<void>(`/customer/${customerId}`);
  }
}

// Factory function for creating customer service instance
export const createCustomerService = (httpClient: HttpClient): CustomerService => {
  return new CustomerServiceImpl(httpClient);
};