// CHG-0061: Traceability header added during drift remediation
import { ObjectId } from 'bson';

export function createObjectIdString() {
  return new ObjectId().toHexString();
}
