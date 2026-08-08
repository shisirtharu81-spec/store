import { Rcon } from 'rcon-client';
import * as util from 'minecraft-server-util';

export const testMinecraftConnection = async (host: string, port: number) => {
  try {
    const status = await util.status(host, port, { timeout: 5000 });
    return { success: true, status };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
};

export const executeRconCommand = async (host: string, port: number, pass: string, command: string) => {
  try {
    const rcon = await Rcon.connect({
      host,
      port,
      password: pass,
    });
    const response = await rcon.send(command);
    rcon.end();
    return { success: true, response };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
};
