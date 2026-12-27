import { S3 } from 'aws-sdk';
import configEnv from '../config';

const endpointPadrao = process.env.NODE_ENV === 'development' ? 'http://localhost:9000' : undefined;

function clienteS3(endpoint?: string): S3 {
  return new S3({
    accessKeyId: configEnv.aws.userKey,
    secretAccessKey: configEnv.aws.userSecret,
    region: configEnv.aws.region,

    ...(endpoint && {
      endpoint,
      s3ForcePathStyle: true,
      sslEnabled: endpoint.startsWith('https://'),
    }),
  });
}

const publicEndpoint = process.env.S3_ENDPOINT || endpointPadrao;

export const s3Interno = clienteS3(process.env.S3_ENDPOINT_INTERNO || publicEndpoint);

export default clienteS3(publicEndpoint);
