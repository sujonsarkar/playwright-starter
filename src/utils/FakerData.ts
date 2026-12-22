export type CustomerData = {
  firstName: string;
  lastName: string;
  postalCode: string;
};

export class FakerData {
  async createCustomer(): Promise<CustomerData> {
    const { faker } = await import('@faker-js/faker');
    return {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      postalCode: faker.location.zipCode('#####'),
    };
  }
}
