import chalk from "chalk";

export class OutputService {
  /**
   * Muestra un mensaje de éxito
   */
  static success(message: string): void {
    console.log(chalk.green(`✅ ${message}`));
  }

  /**
   * Muestra un mensaje de error
   */
  static error(message: string): void {
    console.log(chalk.red(`❌ ${message}`));
  }

  /**
   * Muestra una advertencia
   */
  static warning(message: string): void {
    console.log(chalk.yellow(`⚠️  ${message}`));
  }

  /**
   * Muestra un título con icono
   */
  static title(icon: string, title: string): void {
    console.log(chalk.bold.blue(`\n${icon} ${title}\n`));
  }

  /**
   * Muestra un subtítulo
   */
  static subtitle(text: string): void {
    console.log(chalk.bold.cyan(`\n${text}\n`));
  }

  /**
   * Muestra información con color
   */
  static info(label: string, value: string): void {
    console.log(`${chalk.blue(label)}: ${value}`);
  }

  /**
   * Muestra información con color gris
   */
  static muted(text: string): void {
    console.log(chalk.gray(text));
  }

  /**
   * Muestra un separador
   */
  static separator(): void {
    console.log();
  }

  /**
   * Muestra el inicio de una sección
   */
  static section(icon: string, title: string): void {
    console.log();
    console.log(chalk.bold.blue(`${icon} ${title}`));
    console.log();
  }
}
