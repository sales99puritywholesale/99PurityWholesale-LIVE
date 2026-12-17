import dropshippingEs from './dropshipping';
import fulfillmentConsultingEs from './fulfillment-consulting';
import launchSupportEs from './launch-support';
import paymentProcessingEs from './payment-processing';
import privateLabelEs from './private-label';
import salesDistributionEs from './sales-distribution';
import websiteDevelopmentEs from './website-development';
import type { ServiceContent } from '../types';

const servicesRegistryEs: Record<string, ServiceContent> = {
  dropshipping: dropshippingEs,
  'fulfillment-consulting': fulfillmentConsultingEs,
  'launch-support': launchSupportEs,
  'payment-processing': paymentProcessingEs,
  'private-label': privateLabelEs,
  'sales-distribution': salesDistributionEs,
  'website-development': websiteDevelopmentEs,
};

export default servicesRegistryEs;

