import { Template } from '../../../assertions';
import * as core from '../../../core';
import * as rds from '../../lib';

describe('sql server instance engine', () => {
  describe('SQL Server instance engine', () => {
    test("has ParameterGroup family ending in '11.0' for major version 11", () => {
      const stack = new core.Stack();
      new rds.ParameterGroup(stack, 'ParameterGroup', {
        engine: rds.DatabaseInstanceEngine.sqlServerWeb({
          version: rds.SqlServerEngineVersion.VER_11,
        }),
      }).bindToInstance({});

      Template.fromStack(stack).hasResourceProperties('AWS::RDS::DBParameterGroup', {
        Family: 'sqlserver-web-11.0',
      });
    });

    test("has MajorEngineVersion ending in '11.00' for major version 11", () => {
      const stack = new core.Stack();
      new rds.OptionGroup(stack, 'OptionGroup', {
        engine: rds.DatabaseInstanceEngine.sqlServerWeb({
          version: rds.SqlServerEngineVersion.VER_11,
        }),
        configurations: [
          {
            name: 'SQLSERVER_BACKUP_RESTORE',
            settings: {
              IAM_ROLE_ARN: 'some-role-arn',
            },
          },
        ],
      });

      Template.fromStack(stack).hasResourceProperties('AWS::RDS::OptionGroup', {
        MajorEngineVersion: '11.00',
      });
    });

    test("has ParameterGroup family ending in '17.0' for major version 17", () => {
      const stack = new core.Stack();
      new rds.ParameterGroup(stack, 'ParameterGroup', {
        engine: rds.DatabaseInstanceEngine.sqlServerEe({
          version: rds.SqlServerEngineVersion.VER_17,
        }),
      }).bindToInstance({});

      Template.fromStack(stack).hasResourceProperties('AWS::RDS::DBParameterGroup', {
        Family: 'sqlserver-ee-17.0',
      });
    });

    test("has MajorEngineVersion ending in '17.00' for major version 17", () => {
      const stack = new core.Stack();
      new rds.OptionGroup(stack, 'OptionGroup', {
        engine: rds.DatabaseInstanceEngine.sqlServerEe({
          version: rds.SqlServerEngineVersion.VER_17,
        }),
        configurations: [
          {
            name: 'SQLSERVER_BACKUP_RESTORE',
            settings: {
              IAM_ROLE_ARN: 'some-role-arn',
            },
          },
        ],
      });

      Template.fromStack(stack).hasResourceProperties('AWS::RDS::OptionGroup', {
        MajorEngineVersion: '17.00',
      });
    });
  });

  describe('SQL Server Developer edition instance engines', () => {
    // Developer Edition did not exist before SQL Server 2025, so 17.00 is the only
    // major version these two engines can be paired with today.
    test.each([
      ['sqlserver-dev-ee', rds.DatabaseInstanceEngine.sqlServerDevEe({ version: rds.SqlServerEngineVersion.VER_17_00_4045_5_V1 })],
      ['sqlserver-dev-se', rds.DatabaseInstanceEngine.sqlServerDevSe({ version: rds.SqlServerEngineVersion.VER_17_00_4045_5_V1 })],
    ])("%s has a ParameterGroup family ending in '17.0'", (engineType, engine) => {
      const stack = new core.Stack();
      new rds.ParameterGroup(stack, 'ParameterGroup', { engine }).bindToInstance({});

      Template.fromStack(stack).hasResourceProperties('AWS::RDS::DBParameterGroup', {
        Family: `${engineType}-17.0`,
      });
    });

    test.each([
      ['sqlserver-dev-ee', rds.DatabaseInstanceEngine.sqlServerDevEe({ version: rds.SqlServerEngineVersion.VER_17_00_4045_5_V1 })],
      ['sqlserver-dev-se', rds.DatabaseInstanceEngine.sqlServerDevSe({ version: rds.SqlServerEngineVersion.VER_17_00_4045_5_V1 })],
    ])("%s has a MajorEngineVersion ending in '17.00'", (engineType, engine) => {
      const stack = new core.Stack();
      new rds.OptionGroup(stack, 'OptionGroup', {
        engine,
        configurations: [
          {
            name: 'SQLSERVER_BACKUP_RESTORE',
            settings: {
              IAM_ROLE_ARN: 'some-role-arn',
            },
          },
        ],
      });

      Template.fromStack(stack).hasResourceProperties('AWS::RDS::OptionGroup', {
        EngineName: engineType,
        MajorEngineVersion: '17.00',
      });
    });
  });
});
