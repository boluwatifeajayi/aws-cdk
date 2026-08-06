import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as cdk from 'aws-cdk-lib';
import { IntegTestBaseStack } from './integ-test-base-stack';
import { DatabaseInstance, DatabaseInstanceEngine, SqlServerEngineVersion } from 'aws-cdk-lib/aws-rds';
import { ExpectedResult, IntegTest } from '@aws-cdk/integ-tests-alpha';

/*
 * Stack verification steps:
 * * Deploy one instance per SQL Server Developer edition engine type.
 * * Confirm each instance reports the Developer edition engine it was created with,
 *   rather than the Enterprise or Standard edition it derives its feature set from.
 */

class TestStack extends IntegTestBaseStack {
  public readonly devEeInstanceId: string;
  public readonly devSeInstanceId: string;

  constructor(scope: cdk.App, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const vpc = new ec2.Vpc(this, 'VPC', { maxAzs: 2, restrictDefaultSecurityGroup: false });

    // Developer Edition arrived with SQL Server 2025, so 17.00.4045.5.v1 is the only
    // version either engine can be paired with. Pinned rather than taken from
    // INTEG_TEST_LATEST_SQLSERVER, which will move on to versions these two engines
    // may not offer.
    const version = SqlServerEngineVersion.VER_17_00_4045_5_V1;

    const devEe = new DatabaseInstance(this, 'DevEeInstance', {
      engine: DatabaseInstanceEngine.sqlServerDevEe({ version }),
      vpc,
      vpcSubnets: { subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS },
    });

    const devSe = new DatabaseInstance(this, 'DevSeInstance', {
      engine: DatabaseInstanceEngine.sqlServerDevSe({ version }),
      vpc,
      vpcSubnets: { subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS },
    });

    this.devEeInstanceId = devEe.instanceIdentifier;
    this.devSeInstanceId = devSe.instanceIdentifier;
  }
}

const app = new cdk.App();
const stack = new TestStack(app, 'aws-cdk-rds-instance-sqlserver-dev-editions-integ');
const integ = new IntegTest(app, 'test-rds-instance-sqlserver-dev-editions', {
  testCases: [stack],
});

integ.assertions.awsApiCall('RDS', 'describeDBInstances', {
  DBInstanceIdentifier: stack.devEeInstanceId,
}).expect(ExpectedResult.objectLike({
  DBInstances: [{ Engine: 'sqlserver-dev-ee', EngineVersion: '17.00.4045.5.v1' }],
}));

integ.assertions.awsApiCall('RDS', 'describeDBInstances', {
  DBInstanceIdentifier: stack.devSeInstanceId,
}).expect(ExpectedResult.objectLike({
  DBInstances: [{ Engine: 'sqlserver-dev-se', EngineVersion: '17.00.4045.5.v1' }],
}));
